param(
  [Parameter(Mandatory = $true)][string]$Version,
  [string]$OutputDir = 'dist',
  [switch]$SkipInstaller,
  [switch]$SkipDownloads
)
# Dong goi phat hanh MV Whisk Studio (dung chung local + GitHub Actions):
#  - payload cai dat: app + ffmpeg.exe native (tai chinh thuc gyan.dev, verify SHA256)
#    + ffmpeg-core.wasm du phong (tai jsDelivr @ffmpeg/core 0.12.10, verify SHA256)
#  - MV-Whisk-Studio-Update.zip: chi file app nhe (khong ffmpeg.exe/wasm/du lieu)
#  - MV-Whisk-Studio-Setup.exe: Inno Setup (neu co ISCC va khong -SkipInstaller)
#  - .sha256 cho ca hai file phat hanh
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$repoRoot = Split-Path -Parent $PSScriptRoot
$appDir = Join-Path $repoRoot 'app'
$buildDir = Join-Path $repoRoot 'build'
$payloadDir = Join-Path $buildDir 'payload'
$updateStage = Join-Path $buildDir 'update-stage'
$cacheDir = Join-Path $buildDir 'cache'
if (-not [IO.Path]::IsPathRooted($OutputDir)) { $OutputDir = Join-Path $repoRoot $OutputDir }

$Version = $Version.Trim().TrimStart('v')
if ($Version -notmatch '^\d+\.\d+\.\d+$') { throw "Version khong hop le: $Version" }
$versionInfo = [IO.File]::ReadAllText((Join-Path $appDir 'version.json'), [Text.Encoding]::UTF8) | ConvertFrom-Json
if ([string]$versionInfo.version -ne $Version) {
  throw "app/version.json dang la $($versionInfo.version), khong khop version phat hanh $Version. Hay tang version.json truoc."
}
if ([string]$versionInfo.repository -eq 'OWNER/mv-whisk-studio') {
  throw 'app/version.json con OWNER/mv-whisk-studio. Hay thay OWNER bang ten tai khoan GitHub that truoc khi phat hanh.'
}

# --- Nguon binary ghim phien ban + SHA256 ---
$ffmpegNativeUrl = 'https://www.gyan.dev/ffmpeg/builds/packages/ffmpeg-9.1-essentials_build.zip'
$ffmpegNativeZipSha256 = 'b9bbbb3acece000cbeec994f856649354e52c773807841e78908374b24d658fd'
$wasmUrl = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm/ffmpeg-core.wasm'
$wasmSha256 = '9f57947a5bd530d8f00c5b3f2cb2a3492faa7e5d823315342d6a8656d0a6b7b7'

function Get-VerifiedFile([string]$url, [string]$dest, [string]$sha256) {
  if ((Test-Path $dest -PathType Leaf) -and
      (Get-FileHash $dest -Algorithm SHA256).Hash.ToLower() -eq $sha256) {
    Write-Host "Dung cache da verify: $dest"
    return
  }
  if ($SkipDownloads) { throw "Thieu file cache $dest va dang -SkipDownloads." }
  Write-Host "Tai $url"
  Invoke-WebRequest -Uri $url -OutFile $dest -TimeoutSec 900 -UseBasicParsing `
    -Headers @{ 'User-Agent' = 'MV-Whisk-Studio-Build' }
  $actual = (Get-FileHash $dest -Algorithm SHA256).Hash.ToLower()
  if ($actual -ne $sha256) {
    Remove-Item $dest -Force -ErrorAction SilentlyContinue
    throw "SHA256 khong khop cho $url (mong $sha256, nhan $actual)."
  }
}
function Copy-Tree([string]$from, [string]$to) {
  New-Item -ItemType Directory -Path $to -Force | Out-Null
  Get-ChildItem $from -Recurse -File | ForEach-Object {
    $rel = $_.FullName.Substring($from.Length).TrimStart('\')
    if ($rel -match '(^|\\)(\.export-jobs|backups)(\\|$)' -or $rel -eq 'update.log') { return }
    $dst = Join-Path $to $rel
    $parent = Split-Path -Parent $dst
    if (-not (Test-Path $parent)) { New-Item -ItemType Directory -Path $parent -Force | Out-Null }
    Copy-Item $_.FullName $dst -Force
  }
}
function Write-Sha256File([string]$file) {
  $hash = (Get-FileHash $file -Algorithm SHA256).Hash.ToLower()
  $name = Split-Path -Leaf $file
  [IO.File]::WriteAllText("$file.sha256", "$hash  $name`n", [Text.Encoding]::ASCII)
  Write-Host "$name  SHA256 $hash"
}

foreach ($d in @($payloadDir, $updateStage, $cacheDir, $OutputDir)) {
  if ($d -ne $cacheDir -and (Test-Path $d)) { Remove-Item $d -Recurse -Force }
  New-Item -ItemType Directory -Path $d -Force | Out-Null
}

# --- Payload cai dat ---
Copy-Tree $appDir $payloadDir

$nativeZip = Join-Path $cacheDir 'ffmpeg-9.1-essentials_build.zip'
Get-VerifiedFile $ffmpegNativeUrl $nativeZip $ffmpegNativeZipSha256
$nativeExtract = Join-Path $buildDir 'ffmpeg-native-extract'
if (Test-Path $nativeExtract) { Remove-Item $nativeExtract -Recurse -Force }
Expand-Archive $nativeZip $nativeExtract -Force
$ffmpegExe = Get-ChildItem $nativeExtract -Recurse -Filter 'ffmpeg.exe' | Select-Object -First 1
if (-not $ffmpegExe) { throw 'Khong thay ffmpeg.exe trong goi gyan.dev.' }
Copy-Item $ffmpegExe.FullName (Join-Path $payloadDir 'ffmpeg-native\ffmpeg.exe') -Force
Write-Host "ffmpeg.exe native: $($ffmpegExe.FullName)"

$wasmCache = Join-Path $cacheDir 'ffmpeg-core.wasm'
Get-VerifiedFile $wasmUrl $wasmCache $wasmSha256
foreach ($sub in @('ffmpeg\esm', 'ffmpeg\umd')) {
  $dir = Join-Path $payloadDir $sub
  New-Item -ItemType Directory -Path $dir -Force | Out-Null
  Copy-Item $wasmCache (Join-Path $dir 'ffmpeg-core.wasm') -Force
}

# --- Goi update nhe ---
# TUONG THICH NGUOC TUYET DOI: updater ban cu (v1.0.5/v1.0.6) chi cho phep
# index/server/updater/Mo-Tool/version + lib/ + ffmpeg/ (khong wasm) +
# ffmpeg-native license/readme. v1.1.0 dua icons/ + manifest.webmanifest
# vao goi update nen nang cap tu v1.0.5 bi chan "file ngoai danh sach cho
# phep". Tu nay goi update KHONG BAO GIO chua path ngoai allowlist cu;
# manifest/icon do server.ps1 phuc vu ao, QR nam trong lib/ (duoc phep).
# Setup.exe cai moi van chua day du icons/manifest trong payload.
Copy-Tree $appDir $updateStage
Get-ChildItem $updateStage -Recurse -File |
  Where-Object { $_.Extension -in @('.wasm', '.exe') } |
  ForEach-Object { Remove-Item $_.FullName -Force }
foreach ($legacyExcluded in @('icons', 'manifest.webmanifest', 'update-status.json', 'update.log', 'server.log')) {
  $excludedPath = Join-Path $updateStage $legacyExcluded
  if (Test-Path $excludedPath) { Remove-Item $excludedPath -Recurse -Force }
}
function Test-LegacyUpdaterEntry([string]$rel) {
  # Ban sao allowlist updater v1.0.5 - gac cong build, sai la dung phat hanh.
  $r = $rel.Replace('\', '/').TrimStart('/')
  if ($r -eq '' -or $r.EndsWith('/')) { return $true }
  $exact = @('index.html','server.ps1','updater.ps1','Mo-Tool.bat','version.json',
             'ffmpeg-native/LICENSE.txt','ffmpeg-native/README-NGUON.txt')
  if ($exact -contains $r) { return $true }
  if ($r -match '^lib/[A-Za-z0-9._/-]+$') { return $true }
  if ($r -match '^ffmpeg/[A-Za-z0-9._/-]+$' -and $r -notmatch '\.wasm$') { return $true }
  return $false
}
$updateEntries = @(Get-ChildItem $updateStage -Recurse -File | ForEach-Object {
  $_.FullName.Substring($updateStage.Length).TrimStart('\').Replace('\', '/')
})
foreach ($entry in $updateEntries) {
  if (-not (Test-LegacyUpdaterEntry $entry)) {
    throw "Goi update chua file ngoai allowlist updater cu (se bi ban cu chan): $entry"
  }
}
Write-Host "Goi update tuong thich nguoc: $($updateEntries.Count) file, tat ca trong allowlist updater v1.0.5."
$updateEntries | Sort-Object | ForEach-Object { Write-Host "  update: $_" }
$updateZip = Join-Path $OutputDir 'MV-Whisk-Studio-Update.zip'
if (Test-Path $updateZip) { Remove-Item $updateZip -Force }
Compress-Archive -Path (Join-Path $updateStage '*') -DestinationPath $updateZip -CompressionLevel Optimal
Write-Sha256File $updateZip

# --- Bo cai exe ---
if (-not $SkipInstaller) {
  $isccCandidates = @(
    "$env:ProgramFiles(x86)\Inno Setup 6\ISCC.exe",
    "$env:ProgramFiles\Inno Setup 6\ISCC.exe"
  )
  $iscc = $isccCandidates | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
  if (-not $iscc) {
    $cmd = Get-Command ISCC.exe -ErrorAction SilentlyContinue
    if ($cmd) { $iscc = $cmd.Source }
  }
  if (-not $iscc) {
    throw 'Khong thay Inno Setup 6 (ISCC.exe). Cai bang: choco install innosetup -y (hoac chay lai voi -SkipInstaller).'
  }
  $iss = Join-Path $repoRoot 'installer\MVWhiskStudio.iss'
  & $iscc "/DAppVersion=$Version" "/DPayloadDir=$payloadDir" "/DOutputDir=$OutputDir" $iss
  if ($LASTEXITCODE -ne 0) { throw "Inno Setup build loi, ma thoat $LASTEXITCODE." }
  $setupExe = Join-Path $OutputDir 'MV-Whisk-Studio-Setup.exe'
  if (-not (Test-Path $setupExe -PathType Leaf)) { throw 'Inno Setup khong tao ra MV-Whisk-Studio-Setup.exe.' }
  Write-Sha256File $setupExe
}

Write-Host "Xong phat hanh v$Version trong $OutputDir"
Get-ChildItem $OutputDir -File | ForEach-Object {
  Write-Host ("  {0}  {1:N1} MB" -f $_.Name, ($_.Length / 1MB))
}
