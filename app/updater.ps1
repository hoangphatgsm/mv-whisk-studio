param(
  [Parameter(Mandatory = $true)][string]$AppRoot,
  [Parameter(Mandatory = $true)][string]$Repository,
  [Parameter(Mandatory = $true)][string]$Tag,
  [Parameter(Mandatory = $true)][string]$ExpectedVersion,
  [int]$ServerPid = 0,
  [int]$Port = 8765,
  # Chi dung khi test offline tren may maintainer; server khong bao gio truyen hai tham so nay.
  [string]$SourceZip = '',
  [string]$SourceHashFile = '',
  [switch]$SkipRestart
)
# MV Whisk Studio updater: tai goi cap nhat tu dung GitHub Release trong version.json,
# verify SHA256, chong zip-slip, sao luu ban cu, thay file app, loi thi rollback.
# Khong dung toi Documents\MV Whisk Studio\Du An, .export-jobs hay du lieu trinh duyet.
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$AppRoot = [IO.Path]::GetFullPath($AppRoot)
$logFile = Join-Path $AppRoot 'update.log'
$workDir = Join-Path ([IO.Path]::GetTempPath()) ('mvs-updater-' + [guid]::NewGuid().ToString('N'))
$backupDir = $null
$replaced = $false
$script:FromVersion = 'unknown'
$script:StatusFile = Join-Path $AppRoot 'update-status.json'

function Write-Log([string]$msg) {
  $line = '[{0}] {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $msg
  try { Add-Content -Path $logFile -Value $line -Encoding UTF8 } catch {}
}
function Write-UpdateStatus([string]$state, [string]$message) {
  # Nguyen tu (tmp + Move) de trang poll khong doc file ghi do.
  # Chi state/from/to/message/time, khong token/API key.
  try {
    $obj = @{ state = $state; from = [string]$script:FromVersion;
      to = [string]$ExpectedVersion; message = [string]$message;
      time = [DateTime]::UtcNow.ToString('o') }
    $tmp = $script:StatusFile + '.tmp-' + [guid]::NewGuid().ToString('N')
    [IO.File]::WriteAllText($tmp, ($obj | ConvertTo-Json -Compress),
      (New-Object Text.UTF8Encoding($false)))
    Move-Item $tmp $script:StatusFile -Force
  } catch {}
}
function Assert-SafeInputs {
  if ($Repository -notmatch '^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$' -or $Repository -like 'OWNER/*') {
    throw "Repository khong hop le hoac chua cau hinh: $Repository"
  }
  if ($Tag -notmatch '^v\d+\.\d+\.\d+$') { throw "Tag khong hop le: $Tag" }
  if ($ExpectedVersion -notmatch '^\d+\.\d+\.\d+$') { throw "Version khong hop le: $ExpectedVersion" }
  if ($Tag -ne ('v' + $ExpectedVersion)) { throw 'Tag va ExpectedVersion khong khop.' }
  if (-not (Test-Path (Join-Path $AppRoot 'index.html') -PathType Leaf)) {
    throw "AppRoot khong phai thu muc cai MV Whisk Studio: $AppRoot"
  }
}
function Get-CurrentVersion {
  try {
    $raw = [IO.File]::ReadAllText((Join-Path $AppRoot 'version.json'), [Text.Encoding]::UTF8) | ConvertFrom-Json
    return [string]$raw.version
  } catch { return 'unknown' }
}
function Test-AllowedEntry([string]$rel) {
  $r = $rel.Replace('\', '/').TrimStart('/')
  if ($r -eq '' -or $r.EndsWith('/')) { return $true }
  $exact = @('index.html','server.ps1','updater.ps1','Mo-Tool.bat','version.json',
             'manifest.webmanifest',
             'ffmpeg-native/LICENSE.txt','ffmpeg-native/README-NGUON.txt')
  if ($exact -contains $r) { return $true }
  # Tu v1.1.1 updater cho phep icons/manifest tuong lai. Goi update van
  # giu tuong thich nguoc (khong chua hai muc nay) de ban cu nhay thang
  # len ban moi khong bi allowlist cu chan nhu v1.0.5 -> v1.1.0.
  if ($r -match '^icons/[A-Za-z0-9._-]+\.png$') { return $true }
  if ($r -match '^lib/[A-Za-z0-9._/-]+$') { return $true }
  if ($r -match '^ffmpeg/[A-Za-z0-9._/-]+$' -and $r -notmatch '\.wasm$') { return $true }
  return $false
}
function Expand-SafeZip([string]$zipPath, [string]$destRoot) {
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  $destFull = [IO.Path]::GetFullPath($destRoot)
  $zip = [IO.Compression.ZipFile]::OpenRead($zipPath)
  try {
    foreach ($entry in $zip.Entries) {
      $rel = $entry.FullName.Replace('\', '/')
      if ($rel -match '^[A-Za-z]:' -or $rel.StartsWith('/') -or ($rel -split '/') -contains '..') {
        throw "Goi cap nhat chua duong dan nguy hiem: $rel"
      }
      if (-not (Test-AllowedEntry $rel)) {
        throw "Goi cap nhat chua file ngoai danh sach cho phep: $rel"
      }
      $target = [IO.Path]::GetFullPath((Join-Path $destFull ($rel -replace '/', '\')))
      if (-not $target.StartsWith($destFull + [IO.Path]::DirectorySeparatorChar)) {
        throw "Goi cap nhat vuot thu muc staging: $rel"
      }
      if ($rel.EndsWith('/')) {
        New-Item -ItemType Directory -Path $target -Force | Out-Null
        continue
      }
      $parent = Split-Path -Parent $target
      if (-not (Test-Path $parent)) { New-Item -ItemType Directory -Path $parent -Force | Out-Null }
      $in = $entry.Open()
      try {
        $out = [IO.File]::Create($target)
        try { $in.CopyTo($out) } finally { $out.Dispose() }
      } finally { $in.Dispose() }
    }
  } finally { $zip.Dispose() }
}
function Copy-AppFiles([string]$fromRoot, [string]$toRoot) {
  $items = @('index.html','server.ps1','updater.ps1','Mo-Tool.bat','version.json',
             'manifest.webmanifest','icons',
             'lib','ffmpeg','ffmpeg-native\LICENSE.txt','ffmpeg-native\README-NGUON.txt')
  foreach ($item in $items) {
    $src = Join-Path $fromRoot $item
    if (-not (Test-Path $src)) { continue }
    $dst = Join-Path $toRoot $item
    $parent = Split-Path -Parent $dst
    if (-not (Test-Path $parent)) { New-Item -ItemType Directory -Path $parent -Force | Out-Null }
    if (Test-Path $src -PathType Container) {
      # Overlay tung file: giu ffmpeg-core.wasm san co (goi update khong chua wasm).
      Get-ChildItem $src -Recurse -File |
        Where-Object { $_.Extension -notin @('.wasm', '.exe') } | ForEach-Object {
        $rel = $_.FullName.Substring($src.Length).TrimStart('\')
        $fileDst = Join-Path $dst $rel
        $fileParent = Split-Path -Parent $fileDst
        if (-not (Test-Path $fileParent)) { New-Item -ItemType Directory -Path $fileParent -Force | Out-Null }
        Copy-Item $_.FullName $fileDst -Force
      }
    } else {
      Copy-Item $src $dst -Force
    }
  }
}
function Start-AppServer {
  if ($SkipRestart) { Write-Log 'SkipRestart: khong khoi dong lai server (test).'; return }
  $server = Join-Path $AppRoot 'server.ps1'
  $args = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $server + '" -PreferredPort ' + $Port + ' -NoBrowser'
  Start-Process -FilePath 'powershell.exe' -ArgumentList $args -WorkingDirectory $AppRoot -WindowStyle Hidden | Out-Null
  Write-Log "Da khoi dong lai server local o cong uu tien $Port."
}
function Wait-ServerExit {
  if ($ServerPid -le 0) { return }
  $deadline = (Get-Date).AddSeconds(8)
  while ((Get-Date) -lt $deadline) {
    $proc = Get-Process -Id $ServerPid -ErrorAction SilentlyContinue
    if (-not $proc) { return }
    Start-Sleep -Milliseconds 400
  }
  Write-Log "Server cu (PID $ServerPid) chua tat sau 8 giay, buoc dung de thay file."
  Stop-Process -Id $ServerPid -Force -ErrorAction SilentlyContinue
  Start-Sleep -Seconds 1
}

try {
  Assert-SafeInputs
  New-Item -ItemType Directory -Path $workDir -Force | Out-Null
  $current = Get-CurrentVersion
  $script:FromVersion = $current
  Write-Log "Bat dau nang cap v$current -> v$ExpectedVersion tu $Repository $Tag."
  Write-UpdateStatus 'downloading' 'Dang chuan bi tai goi cap nhat...'
  Wait-ServerExit

  $zipPath = Join-Path $workDir 'MV-Whisk-Studio-Update.zip'
  $hashPath = $zipPath + '.sha256'
  if ($SourceZip) {
    Copy-Item $SourceZip $zipPath -Force
    Copy-Item $SourceHashFile $hashPath -Force
    Write-Log 'Dung goi update local (test offline).'
  } else {
    $base = "https://github.com/$Repository/releases/download/$Tag"
    $headers = @{ 'User-Agent' = 'MV-Whisk-Studio-Updater' }
    Write-Log 'Dang tai goi cap nhat tu GitHub Releases...'
    Invoke-WebRequest -Uri "$base/MV-Whisk-Studio-Update.zip" -Headers $headers `
      -OutFile $zipPath -TimeoutSec 300 -UseBasicParsing
    Invoke-WebRequest -Uri "$base/MV-Whisk-Studio-Update.zip.sha256" -Headers $headers `
      -OutFile $hashPath -TimeoutSec 60 -UseBasicParsing
  }

  Write-UpdateStatus 'verifying' 'Dang kiem tra SHA256 va danh sach file trong goi cap nhat...'
  $expectedHash = (([IO.File]::ReadAllText($hashPath)).Trim() -split '\s+')[0].ToLower()
  if ($expectedHash -notmatch '^[a-f0-9]{64}$') { throw 'File .sha256 khong hop le.' }
  $actualHash = (Get-FileHash $zipPath -Algorithm SHA256).Hash.ToLower()
  if ($actualHash -ne $expectedHash) {
    throw "SHA256 khong khop (mong $expectedHash, nhan $actualHash). Da dung nang cap, ban cu giu nguyen."
  }
  Write-Log 'SHA256 khop.'

  $staging = Join-Path $workDir 'staging'
  New-Item -ItemType Directory -Path $staging -Force | Out-Null
  Expand-SafeZip $zipPath $staging

  $stagedVersionFile = Join-Path $staging 'version.json'
  if (-not (Test-Path $stagedVersionFile -PathType Leaf)) { throw 'Goi cap nhat thieu version.json.' }
  $staged = [IO.File]::ReadAllText($stagedVersionFile, [Text.Encoding]::UTF8) | ConvertFrom-Json
  if ([string]$staged.version -ne $ExpectedVersion) {
    throw "Version trong goi ($($staged.version)) khong khop ban phat hanh ($ExpectedVersion)."
  }
  if ([string]$staged.repository -ne $Repository) {
    throw "Repository trong goi ($($staged.repository)) khong khop $Repository."
  }
  foreach ($required in @('index.html','server.ps1','updater.ps1','Mo-Tool.bat')) {
    if (-not (Test-Path (Join-Path $staging $required) -PathType Leaf)) {
      throw "Goi cap nhat thieu file bat buoc: $required"
    }
  }

  Write-UpdateStatus 'backup' 'Dang sao luu ban cu truoc khi thay file...'
  $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
  $backupRoot = Join-Path $AppRoot 'backups'
  $backupDir = Join-Path $backupRoot ("backup-v$current-$stamp")
  New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
  Copy-AppFiles $AppRoot $backupDir
  Write-Log "Da sao luu ban cu vao backups\backup-v$current-$stamp."

  Write-UpdateStatus 'applying' 'Dang thay file chuong trinh bang ban moi...'
  Copy-AppFiles $staging $AppRoot
  $replaced = $true
  $nowVersion = Get-CurrentVersion
  if ($nowVersion -ne $ExpectedVersion) { throw "Sau khi thay file version van la $nowVersion." }
  Write-Log "Nang cap thanh cong len v$ExpectedVersion."

  # Giu 3 ban sao luu gan nhat.
  try {
    Get-ChildItem $backupRoot -Directory -Filter 'backup-*' |
      Sort-Object LastWriteTime -Descending | Select-Object -Skip 3 |
      ForEach-Object { Remove-Item $_.FullName -Recurse -Force -ErrorAction SilentlyContinue }
  } catch {}

  Write-UpdateStatus 'restarting' 'Dang khoi dong lai server local...'
  Start-AppServer
  Write-UpdateStatus 'success' "Da nang cap thanh cong len v$ExpectedVersion."
  exit 0
} catch {
  $msg = [string]$_.Exception.Message
  Write-Log "LOI nang cap: $msg"
  if ($replaced -and $backupDir -and (Test-Path $backupDir)) {
    try {
      Copy-AppFiles $backupDir $AppRoot
      Write-Log "Da rollback ve ban cu (version hien tai: $(Get-CurrentVersion))."
    } catch {
      Write-Log "Rollback cung loi: $($_.Exception.Message). Ban sao luu nam o $backupDir"
    }
  }
  Write-UpdateStatus 'error' $msg
  try { Start-AppServer } catch { Write-Log "Khong khoi dong lai duoc server: $($_.Exception.Message)" }
  exit 1
} finally {
  Remove-Item $workDir -Recurse -Force -ErrorAction SilentlyContinue
}
