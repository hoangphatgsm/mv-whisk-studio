param([int]$PreferredPort = 8765, [switch]$NoBrowser, [switch]$LanRestart, [int]$WaitForPid = 0)
# MV Whisk Studio - server local + helper xuat video NATIVE + kiem tra nang cap
# Chi bind loopback (localhost/127.0.0.1), token ngau nhien moi lan chay.
# Helper chi chay Main\ffmpeg-native\ffmpeg.exe dong goi, file nam trong
# Main\.export-jobs\<jobId>\, khong thuc thi lenh nao khac.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$ffmpegExe = Join-Path $root 'ffmpeg-native\ffmpeg.exe'
$jobsRoot = Join-Path $root '.export-jobs'
if (-not (Test-Path $jobsRoot)) { New-Item -ItemType Directory -Path $jobsRoot | Out-Null }
$token = [guid]::NewGuid().ToString('N')
$script:Jobs = @{}
$script:EncoderCache = $null
$script:ShutdownAfterResponse = $false
$script:ServerStartedAt = Get-Date
$script:HeartbeatClients = @{}
$script:HeartbeatClosingAt = $null
$script:EverHeartbeat = $false
$script:ServerLogFile = Join-Path $root 'server.log'
$script:LanDataDir = if ($env:LOCALAPPDATA) {
  Join-Path $env:LOCALAPPDATA 'MV Whisk Studio'
} else { Join-Path $root '.mvs-data' }
try { New-Item -ItemType Directory -Path $script:LanDataDir -Force | Out-Null } catch {}
$script:LanStateFile = Join-Path $script:LanDataDir 'lan-state.json'
$script:LanState = @{ enabled = $false; pairHash = ''; codeHash = '';
  pairExpiresUtc = ''; sessions = (New-Object System.Collections.ArrayList);
  lastBindError = ''; lastFirewallError = '' }
$script:LanPairToken = ''
$script:LanPairCode = ''
$script:LanBound = $false
$script:LanIp = ''
$script:LanBindError = ''
$script:PairAttempts = @{}
$script:JobOwners = @{}
$script:ProxyTasks = New-Object System.Collections.ArrayList
$script:LastActivityAt = Get-Date
function Write-ServerLog([string]$msg) {
  try {
    $line = '[{0}] {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $msg
    Add-Content -Path $script:ServerLogFile -Value $line -Encoding UTF8
  } catch {}
}
$script:Listening = $false
function Show-StartupError([string]$message) {
  # Shortcut chay an: loi khoi dong ma khong bao thi lee chi thay trinh
  # duyet ERR_CONNECTION_REFUSED / HTTP 503 ma khong biet vi sao.
  try {
    Add-Type -AssemblyName System.Windows.Forms
    [void][System.Windows.Forms.MessageBox]::Show(
      $message + "`r`n`r`nNhật ký: " + $script:ServerLogFile +
      "`r`nNếu tool vẫn không mở, tải MV-Whisk-Studio-Setup.exe bản mới nhất " +
      "từ GitHub Releases và cài đè; dự án/cài đặt được giữ nguyên.",
      'Tool Tạo Video Master không mở được',
      [System.Windows.Forms.MessageBoxButtons]::OK,
      [System.Windows.Forms.MessageBoxIcon]::Error)
  } catch {}
}
# Crash bat ky truoc khi listen: ghi log day du + MessageBox, khong chet
# im lang trong cua so an (loi that v1.1.3: bam shortcut, localhost:8765
# ERR_CONNECTION_REFUSED roi HTTP 503 http.sys, khong thong bao nao).
trap {
  $errText = [string]$_.Exception.Message
  try {
    Write-ServerLog ("LOI khoi dong server (dang nghe=$script:Listening): " +
      $errText + ' | ' + [string]$_.ScriptStackTrace)
  } catch {}
  if (-not $script:Listening) {
    Show-StartupError ("Server local không khởi động được.`r`n`r`n" + $errText)
  }
  exit 1
}

# Mot server duy nhat, cong co dinh 8765: PID file ghi tien trinh cua chinh
# tool de shortcut/LAN toggle khong spawn server thu hai chong prefix
# HttpListener (loi that v1.1.1: server moi bind trung localhost:8765 voi
# server cu chua tat, retry spam, cong nhay 8766/8767).
$script:ServerPidFile = Join-Path $script:LanDataDir 'server.pid.json'
function Save-ServerPidFile([int]$serverPort) {
  try {
    @{ pid = $PID; port = $serverPort; root = $root;
       startedUtc = [DateTime]::UtcNow.ToString('o') } |
      ConvertTo-Json -Compress |
      Set-Content -Path $script:ServerPidFile -Encoding UTF8
  } catch {}
}
function Remove-ServerPidFile {
  try {
    if (-not (Test-Path $script:ServerPidFile -PathType Leaf)) { return }
    $rec = [IO.File]::ReadAllText($script:ServerPidFile, [Text.Encoding]::UTF8) |
      ConvertFrom-Json
    if ([int]$rec.pid -eq $PID) { Remove-Item $script:ServerPidFile -Force }
  } catch {}
}
function Get-RecordedServer {
  try {
    if (-not (Test-Path $script:ServerPidFile -PathType Leaf)) { return $null }
    $rec = [IO.File]::ReadAllText($script:ServerPidFile, [Text.Encoding]::UTF8) |
      ConvertFrom-Json
    if ([int]$rec.pid -le 0 -or [int]$rec.pid -eq $PID) { return $null }
    if ([string]$rec.root -and [string]$rec.root -ne $root) { return $null }
    return $rec
  } catch { return $null }
}
function Test-ToolProcessAlive([int]$procId) {
  try {
    $proc = Get-Process -Id $procId -ErrorAction Stop
    return ($proc.ProcessName -match '^(powershell|pwsh)$')
  } catch { return $false }
}
function Wait-ToolProcessExit([int]$procId, [int]$seconds) {
  $deadline = (Get-Date).AddSeconds($seconds)
  while ((Get-Date) -lt $deadline) {
    if (-not (Test-ToolProcessAlive $procId)) { return $true }
    Start-Sleep -Milliseconds 200
  }
  return (-not (Test-ToolProcessAlive $procId))
}
# Health check phan biet ba trang thai khac han nhau de sua dung khau:
# ok = server tool dang phuc vu; refused = khong ai nghe cong;
# http503 = http.sys con giu prefix/queue nhung khong co tien trinh phuc
# vu tu te (server cu treo hoac queue sot sau bind LAN Access denied,
# cong nhay 8765-8767). 503 khong phai loi mang nha/DNS.
function Test-ServerHealth([int]$checkPort) {
  try {
    $resp = Invoke-RestMethod -Uri "http://localhost:$checkPort/api/update/version" `
      -TimeoutSec 2 -Method Get
    if ($resp -and $resp.ok -and $resp.version) {
      return @{ state = 'ok'; port = $checkPort; version = [string]$resp.version }
    }
    return @{ state = 'other'; port = $checkPort; version = '' }
  } catch {
    $status = 0
    try { $status = [int]$_.Exception.Response.StatusCode } catch {}
    if ($status -eq 503) {
      return @{ state = 'http503'; port = $checkPort; version = '' }
    }
    if ($status -gt 0) {
      return @{ state = 'http' + $status; port = $checkPort; version = '' }
    }
    return @{ state = 'refused'; port = $checkPort; version = '' }
  }
}
function Wait-ServerHealth($checkPorts, [int]$seconds) {
  $deadline = (Get-Date).AddSeconds($seconds)
  $last = @{ state = 'refused'; port = 8765; version = '' }
  do {
    foreach ($checkPort in @($checkPorts)) {
      $health = Test-ServerHealth ([int]$checkPort)
      if ($health.state -eq 'ok') { return $health }
      if ([int]$checkPort -eq 8765) { $last = $health }
    }
    if ((Get-Date) -ge $deadline) { break }
    Start-Sleep -Milliseconds 400
  } while ($true)
  return $last
}
function Get-ToolServerProcessIds {
  # Chi dung tien trinh PowerShell co command line chua dung
  # <thu muc cai>\server.ps1 cua chinh tool; khong dung process la,
  # khong dung updater (updater.ps1 o thu muc tam) hay grant-lan.ps1.
  $ids = @()
  try {
    $serverScript = Join-Path $root 'server.ps1'
    foreach ($proc in @(Get-CimInstance Win32_Process -ErrorAction Stop)) {
      if ([int]$proc.ProcessId -eq $PID) { continue }
      if ([string]$proc.Name -notmatch '^(powershell|pwsh)\.exe$') { continue }
      $cmd = [string]$proc.CommandLine
      if ($cmd -and $cmd.IndexOf($serverScript,
          [StringComparison]::OrdinalIgnoreCase) -ge 0) {
        $ids += [int]$proc.ProcessId
      }
    }
  } catch {}
  return @($ids | Select-Object -Unique)
}
function Stop-StaleToolServers([string]$reason) {
  $ids = @(Get-ToolServerProcessIds)
  $recorded = Get-RecordedServer
  if ($recorded -and (Test-ToolProcessAlive ([int]$recorded.pid)) -and
      $ids -notcontains [int]$recorded.pid) {
    $ids += [int]$recorded.pid
  }
  foreach ($procId in $ids) {
    Write-ServerLog "Dung server tool cu (PID $procId): $reason"
    try { Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue } catch {}
  }
  foreach ($procId in $ids) { [void](Wait-ToolProcessExit $procId 10) }
  return $ids.Count
}
function Test-UpdateInProgress {
  try {
    $file = Join-Path $root 'update-status.json'
    if (-not (Test-Path $file -PathType Leaf)) { return $false }
    $raw = [IO.File]::ReadAllText($file, [Text.Encoding]::UTF8) | ConvertFrom-Json
    if ([string]$raw.state -notin @('downloading','verifying','backup',
        'applying','restarting')) { return $false }
    $when = [DateTime]::MinValue
    if (-not [DateTime]::TryParse([string]$raw.time, [ref]$when)) { return $false }
    return (([DateTime]::UtcNow - $when.ToUniversalTime()).TotalMinutes -lt 5)
  } catch { return $false }
}

try { $host.UI.RawUI.WindowTitle = 'Tool Tạo Video Master' } catch {}
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$script:FfmpegVersion = ''

# Don job cu hon 24 gio (chi thu muc job-* trong .export-jobs)
try {
  Get-ChildItem $jobsRoot -Directory -Filter 'job-*' -ErrorAction SilentlyContinue |
    Where-Object { $_.LastWriteTime -lt (Get-Date).AddHours(-24) } |
    ForEach-Object { Remove-Item $_.FullName -Recurse -Force -ErrorAction SilentlyContinue }
} catch {}

function Quote-Arg([string]$a) {
  if ($a -eq '') { return '""' }
  if ($a -notmatch '[\s"]') { return $a }
  $sb = New-Object System.Text.StringBuilder
  [void]$sb.Append('"')
  $slashes = 0
  foreach ($ch in $a.ToCharArray()) {
    if ($ch -eq '\') { $slashes++ ; continue }
    if ($ch -eq '"') {
      [void]$sb.Append('\' * ($slashes * 2 + 1))
      [void]$sb.Append('"')
    } else {
      if ($slashes -gt 0) { [void]$sb.Append('\' * $slashes) }
      [void]$sb.Append($ch)
    }
    $slashes = 0
  }
  if ($slashes -gt 0) { [void]$sb.Append('\' * ($slashes * 2)) }
  [void]$sb.Append('"')
  return $sb.ToString()
}
function Join-Args($arr) {
  return (($arr | ForEach-Object { Quote-Arg ([string]$_) }) -join ' ')
}
function Send-Bytes($ctx, [int]$status, [string]$contentType, [byte[]]$bytes) {
  $ctx.Response.StatusCode = $status
  $ctx.Response.ContentType = $contentType
  $ctx.Response.Headers.Add('Cache-Control','no-cache')
  $ctx.Response.ContentLength64 = $bytes.Length
  if ($bytes.Length -gt 0) { $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length) }
}
function Send-Json($ctx, [int]$status, $obj) {
  # Trang cu o cong du phong 8766/8767 van doc duoc version/status cua
  # server moi o cong co dinh 8765 de tu chuyen ve dung origin.
  try {
    $origin = [string]$ctx.Request.Headers['Origin']
    if ($origin -match '^http://(localhost|127\.0\.0\.1):[0-9]+$') {
      $ctx.Response.Headers.Add('Access-Control-Allow-Origin', $origin)
    }
  } catch {}
  $json = $obj | ConvertTo-Json -Compress -Depth 6
  Send-Bytes $ctx $status 'application/json; charset=utf-8' ([Text.Encoding]::UTF8.GetBytes($json))
}
function Send-Error($ctx, [int]$status, [string]$msg) {
  Send-Json $ctx $status @{ ok = $false; error = $msg }
}
function Read-BodyBytes($ctx, [long]$limit) {
  $ms = New-Object System.IO.MemoryStream
  $buf = New-Object byte[] 65536
  $total = 0
  while (($n = $ctx.Request.InputStream.Read($buf, 0, $buf.Length)) -gt 0) {
    $total += $n
    if ($total -gt $limit) { $ms.Dispose(); throw 'body-too-large' }
    $ms.Write($buf, 0, $n)
  }
  $bytes = $ms.ToArray(); $ms.Dispose()
  return ,$bytes
}
function Test-SafeName([string]$name) {
  return ($name -match '^[A-Za-z0-9][A-Za-z0-9._-]{0,140}$' -and $name -notmatch '\.\.')
}
function Get-JobDir([string]$jobId) {
  if ($jobId -notmatch '^[a-f0-9]{16}$') { return $null }
  $dir = Join-Path $jobsRoot ("job-" + $jobId)
  $full = [IO.Path]::GetFullPath($dir)
  if (-not $full.StartsWith([IO.Path]::GetFullPath($jobsRoot))) { return $null }
  return $full
}
function Test-FfmpegArgs($argsArr, [string]$jobDir = '') {
  if ($null -eq $argsArr) { return 'thieu args' }
  $arr = @($argsArr | ForEach-Object { [string]$_ })
  if ($arr.Count -lt 1 -or $arr.Count -gt 500) { return 'so luong args khong hop le' }
  $blocked = @('-dump_attachment','-attach',
    '-protocol_whitelist','-allowed_extensions','-format_whitelist')
  $filterScriptOptions = @('-/filter_complex','-/vf','-/filter:v','-/af','-/filter:a')
  $totalLength = 0
  for ($i = 0; $i -lt $arr.Count; $i++) {
    $a = $arr[$i]
    $totalLength += $a.Length + 1
    if ($a.Length -gt 30000) { return 'arg qua dai' }
    if ($totalLength -gt 30000) { return 'tong args qua dai' }
    if ($blocked -contains $a) { return "arg bi chan: $a" }
    if ($a -match '(?i)^-filter(_complex)?_script(:[av])?$') {
      return 'cu phap filter script cu khong duoc phep'
    }
    if ($a.StartsWith('-/')) {
      # FFmpeg 9.1: -/filter_complex <file> doc filter dai tu file trong job.
      # Chi 5 option filter nay, chi basename filter_*.txt, khong doc file tuy y.
      if ($filterScriptOptions -notcontains $a) { return "option doc file bi chan: $a" }
      if ($i + 1 -ge $arr.Count) { return 'thieu file filter script' }
      $scriptName = [string]$arr[$i + 1]
      if ($scriptName -notmatch '^filter_[A-Za-z0-9_-]+\.txt$') {
        return 'file filter script khong hop le'
      }
      if ($jobDir) {
        $scriptFile = Join-Path $jobDir $scriptName
        if (-not (Test-Path $scriptFile -PathType Leaf)) {
          return 'khong thay file filter script trong job'
        }
        if ((Get-Item $scriptFile).Length -gt 4MB) {
          return 'file filter script qua lon'
        }
        $filterText = [IO.File]::ReadAllText($scriptFile, [Text.Encoding]::UTF8)
        if ($filterText -match '(?i)(movie=|amovie=|textfile=|fontfile=)') {
          return 'chan doc file qua filter'
        }
        if ($filterText -match '(?i)subtitles=' -and
            $filterText -notmatch "(?i)subtitles='?[A-Za-z0-9][A-Za-z0-9._-]*") {
          return 'file phu de khong hop le'
        }
      }
    }
    if ($a -match '(?i)^(https?|rtmp|rtmps|udp|tcp|ftp|srt)://') { return 'chan truy cap mang trong args' }
    if ($a -match '(?i)^pipe:') { return 'chan pipe trong args' }
    if ($a -match '(?i)(movie=|amovie=|textfile=|fontfile=)') { return 'chan doc file qua filter' }
    if ($a -match '(?i)subtitles=') {
      # Cho phep subtitles=<ten file phu de trong job> (Tab 4 dot SRT),
      # chan moi duong dan ngoai job.
      if ($a -notmatch "(?i)subtitles='?([A-Za-z0-9][A-Za-z0-9._-]*)") { return 'file phu de khong hop le' }
    }
    if ($a -match '^[A-Za-z]:[\\/]' -or $a -match '^\\\\' -or $a -match '(^|[\\/])\.\.([\\/]|$)') {
      return 'chan duong dan ngoai thu muc job'
    }
    if ($a -eq '-f' -and $i + 1 -lt $arr.Count -and $arr[$i+1] -eq 'lavfi') {
      return 'chan lavfi input'
    }
    if ($a -eq '-i') {
      if ($i + 1 -ge $arr.Count) { return 'thieu file sau -i' }
      if (-not (Test-SafeName $arr[$i+1])) { return "file input khong hop le: $($arr[$i+1])" }
    }
  }
  $last = $arr[$arr.Count - 1]
  if (-not (Test-SafeName $last)) { return "file output khong hop le: $last" }
  return $null
}
function Invoke-FfmpegProbe($probeArgs, [int]$timeoutMs) {
  $logFile = Join-Path $jobsRoot ('probe-' + [guid]::NewGuid().ToString('N').Substring(0,8) + '.log')
  try {
    $p = Start-Process -FilePath $ffmpegExe -ArgumentList (Join-Args $probeArgs) `
      -WorkingDirectory $jobsRoot -NoNewWindow -PassThru `
      -RedirectStandardError $logFile -RedirectStandardOutput ($logFile + '.out')
    if (-not $p.WaitForExit($timeoutMs)) {
      try { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue } catch {}
      return @{ ok = $false; log = '' }
    }
    $log = ''
    try { $log = [IO.File]::ReadAllText($logFile) } catch {}
    try { $log += [IO.File]::ReadAllText($logFile + '.out') } catch {}
    return @{ ok = ($p.ExitCode -eq 0); log = $log }
  } catch {
    return @{ ok = $false; log = [string]$_.Exception.Message }
  } finally {
    Remove-Item $logFile -Force -ErrorAction SilentlyContinue
    Remove-Item ($logFile + '.out') -Force -ErrorAction SilentlyContinue
  }
}
function Get-EncoderInfo {
  if ($script:EncoderCache) { return $script:EncoderCache }
  $info = @{ ok = $false; ffmpeg = $false; version = ''; hwEncoder = '';
             encoders = @{ libx264 = $false; h264_nvenc = $false; h264_qsv = $false; h264_amf = $false } }
  if (-not (Test-Path $ffmpegExe -PathType Leaf)) {
    $script:EncoderCache = $info; return $info
  }
  $exeInfo = Get-Item $ffmpegExe
  $cacheKey = "$($exeInfo.Length)|$($exeInfo.LastWriteTimeUtc.Ticks)"
  $cacheFile = Join-Path $jobsRoot 'encoder-cache.json'
  try {
    if (Test-Path $cacheFile) {
      $cached = [IO.File]::ReadAllText($cacheFile) | ConvertFrom-Json
      if ($cached.key -eq $cacheKey) {
        $info.ok = $true; $info.ffmpeg = $true
        $info.version = [string]$cached.version
        $info.hwEncoder = [string]$cached.hwEncoder
        foreach ($k in @('libx264','h264_nvenc','h264_qsv','h264_amf')) {
          $info.encoders[$k] = [bool]$cached.encoders.$k
        }
        $script:EncoderCache = $info; return $info
      }
    }
  } catch {}
  $ver = Invoke-FfmpegProbe @('-hide_banner','-version') 15000
  if ($ver.log) { $info.version = (($ver.log -split "`r?`n")[0]).Trim() }
  foreach ($enc in @('h264_nvenc','h264_qsv','h264_amf','libx264')) {
    $test = Invoke-FfmpegProbe @('-hide_banner','-nostdin','-f','lavfi','-i',
      'testsrc2=duration=0.2:size=320x240:rate=10','-frames:v','2',
      '-c:v',$enc,'-f','null','NUL') 20000
    $info.encoders[$enc] = [bool]$test.ok
    if ($test.ok -and $enc -ne 'libx264' -and -not $info.hwEncoder) {
      $info.hwEncoder = $enc
    }
  }
  $info.ok = $true; $info.ffmpeg = $true
  try {
    @{ key = $cacheKey; version = $info.version; hwEncoder = $info.hwEncoder;
       encoders = $info.encoders } | ConvertTo-Json -Compress |
      Set-Content -Path $cacheFile -Encoding UTF8
  } catch {}
  $script:EncoderCache = $info
  return $info
}

function Get-AppVersionInfo {
  $file = Join-Path $root 'version.json'
  $info = @{ version = '1.1.4'; repository = 'OWNER/mv-whisk-studio'; channel = 'stable' }
  try {
    if (Test-Path $file -PathType Leaf) {
      $raw = [IO.File]::ReadAllText($file, [Text.Encoding]::UTF8) | ConvertFrom-Json
      if ($raw.version) { $info.version = [string]$raw.version }
      if ($raw.repository) { $info.repository = [string]$raw.repository }
      if ($raw.channel) { $info.channel = [string]$raw.channel }
    }
  } catch {}
  return $info
}
function Write-UpdateStatus([string]$state, [string]$from, [string]$to, [string]$message) {
  # Trang thai nang cap de trang poll bao loi that thay vi quay mai.
  # Chi state/from/to/message/time, tuyet doi khong token/API key.
  try {
    $obj = @{ state = $state; from = $from; to = $to; message = $message;
      time = [DateTime]::UtcNow.ToString('o') }
    $file = Join-Path $root 'update-status.json'
    $tmp = $file + '.tmp-' + [guid]::NewGuid().ToString('N')
    [IO.File]::WriteAllText($tmp, ($obj | ConvertTo-Json -Compress),
      (New-Object Text.UTF8Encoding($false)))
    Move-Item $tmp $file -Force
  } catch {}
}
function Get-UpdateStatusObject {
  $vinfo = Get-AppVersionInfo
  $obj = @{ ok = $true; state = 'idle'; from = ''; to = '';
    message = ''; time = ''; version = [string]$vinfo.version }
  try {
    $file = Join-Path $root 'update-status.json'
    if (Test-Path $file -PathType Leaf) {
      $raw = [IO.File]::ReadAllText($file, [Text.Encoding]::UTF8) | ConvertFrom-Json
      foreach ($k in @('state','from','to','message','time')) {
        if ($raw.$k) { $obj[$k] = [string]$raw.$k }
      }
    }
  } catch {}
  return $obj
}
function Get-VirtualManifestBytes {
  # Goi update tuong thich nguoc khong chua manifest.webmanifest/icons (updater
  # cu chan), nen server tu phuc vu manifest + icon ao. Ban cai moi co file
  # that thi static van dung duoc; duong dan giu nguyen cho iPhone.
  $json = '{"name":"Tool Tạo Video Master","short_name":"Video Master",' +
    '"description":"Tao thumbnail, MV va workflow tren iPhone cung WiFi voi PC",' +
    '"lang":"vi","start_url":"/","scope":"/","display":"standalone",' +
    '"background_color":"#0f0f12","theme_color":"#0f0f12","icons":[' +
    '{"src":"/icons/icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},' +
    '{"src":"/icons/icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]}'
  return ,[Text.Encoding]::UTF8.GetBytes($json)
}
$script:VirtualIconCache = @{}
function Get-VirtualIconBytes([int]$size) {
  if ($script:VirtualIconCache.ContainsKey($size)) {
    return ,$script:VirtualIconCache[$size]
  }
  $bytes = $null
  try {
    Add-Type -AssemblyName System.Drawing
    $bmp = New-Object System.Drawing.Bitmap($size, $size)
    try {
      $g = [System.Drawing.Graphics]::FromImage($bmp)
      try {
        $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
        $bg = New-Object System.Drawing.SolidBrush(
          [System.Drawing.Color]::FromArgb(255,15,15,18))
        $g.FillRectangle($bg, 0, 0, $size, $size); $bg.Dispose()
        $accent = New-Object System.Drawing.SolidBrush(
          [System.Drawing.Color]::FromArgb(255,249,115,22))
        $dot = [int]($size * 0.16)
        $g.FillEllipse($accent, [int]($size*0.68), [int]($size*0.14), $dot, $dot)
        $accent.Dispose()
        $fontSize = [single]($size * 0.34)
        $font = New-Object System.Drawing.Font('Arial', $fontSize,
          [System.Drawing.FontStyle]::Bold,
          [System.Drawing.GraphicsUnit]::Pixel)
        $white = New-Object System.Drawing.SolidBrush(
          [System.Drawing.Color]::White)
        $fmt = New-Object System.Drawing.StringFormat
        $fmt.Alignment = [System.Drawing.StringAlignment]::Center
        $fmt.LineAlignment = [System.Drawing.StringAlignment]::Center
        $rect = New-Object System.Drawing.RectangleF(0, [single]($size*0.08),
          [single]$size, [single]($size*0.84))
        $g.DrawString('MV', $font, $white, $rect, $fmt)
        $fmt.Dispose(); $white.Dispose(); $font.Dispose()
      } finally { $g.Dispose() }
      $ms = New-Object System.IO.MemoryStream
      try {
        $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
        $bytes = $ms.ToArray()
      } finally { $ms.Dispose() }
    } finally { $bmp.Dispose() }
  } catch {
    # PNG 1x1 trong suot du phong neu System.Drawing khong san sang.
    $bytes = [Convert]::FromBase64String(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=')
  }
  $script:VirtualIconCache[$size] = $bytes
  return ,$bytes
}
function Stop-ProxyTasks {
  foreach ($task in @($script:ProxyTasks)) {
    try { $task.PowerShell.Stop() } catch {}
    try { $task.PowerShell.Dispose() } catch {}
  }
  $script:ProxyTasks.Clear()
}
function Compare-Semver([string]$a, [string]$b) {
  $pa = @($a.Trim().TrimStart('v') -split '\.' | ForEach-Object { [int]($_ -replace '[^0-9].*$','') })
  $pb = @($b.Trim().TrimStart('v') -split '\.' | ForEach-Object { [int]($_ -replace '[^0-9].*$','') })
  for ($i = 0; $i -lt 3; $i++) {
    $x = if ($i -lt $pa.Count) { $pa[$i] } else { 0 }
    $y = if ($i -lt $pb.Count) { $pb[$i] } else { 0 }
    if ($x -lt $y) { return -1 }
    if ($x -gt $y) { return 1 }
  }
  return 0
}
function Get-UpdateCheck {
  $info = Get-AppVersionInfo
  $repo = [string]$info.repository
  if ($repo -eq 'OWNER/mv-whisk-studio' -or $repo -notmatch '^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$') {
    throw 'Tool chua cau hinh repo GitHub (version.json con OWNER/mv-whisk-studio). Hay thay OWNER bang ten tai khoan GitHub that roi phat hanh lai.'
  }
  $headers = @{ 'User-Agent' = 'MV-Whisk-Studio-Updater'; 'Accept' = 'application/vnd.github+json' }
  $uri = "https://api.github.com/repos/$repo/releases/latest"
  try {
    $rel = Invoke-RestMethod -Uri $uri -Headers $headers -TimeoutSec 20 -Method Get
  } catch {
    throw "Khong goi duoc GitHub Releases ($repo): $($_.Exception.Message)"
  }
  $tag = [string]$rel.tag_name
  if ($tag -notmatch '^v\d+\.\d+\.\d+$') { throw "Tag phat hanh khong hop le: $tag" }
  $latest = $tag.TrimStart('v')
  $zipAsset = $null; $hashAsset = $null
  foreach ($asset in @($rel.assets)) {
    if ([string]$asset.name -eq 'MV-Whisk-Studio-Update.zip') { $zipAsset = $asset }
    if ([string]$asset.name -eq 'MV-Whisk-Studio-Update.zip.sha256') { $hashAsset = $asset }
  }
  $available = (Compare-Semver $latest ([string]$info.version)) -gt 0
  if ($available -and (-not $zipAsset -or -not $hashAsset)) {
    throw "Ban $tag thieu file MV-Whisk-Studio-Update.zip hoac .sha256 tren GitHub Releases."
  }
  return @{
    ok = $true; current = [string]$info.version; latest = $latest; tag = $tag
    repository = $repo; channel = [string]$info.channel
    updateAvailable = [bool]$available
    changelog = [string]$rel.body; publishedAt = [string]$rel.published_at
    size = if ($zipAsset) { [long]$zipAsset.size } else { 0 }
    assetName = 'MV-Whisk-Studio-Update.zip'
  }
}


# ===== iPhone cung WiFi (LAN): ghep noi QR/ma 6 so, phien cookie, proxy API =====
# Mac dinh TAT: server chi nghe localhost. Chi khi lee bat trong giao dien
# PC moi bind them dia chi LAN; thiet bi LAN chua ghep chi thay trang ghep
# noi, khong thay app/API key/du an. Phien LAN khong duoc nang cap phan mem,
# doi cai dat server hay tat server (chan phia server theo IP + phien).
function Get-Sha256Hex([string]$text) {
  $sha = [Security.Cryptography.SHA256]::Create()
  try {
    $bytes = [Text.Encoding]::UTF8.GetBytes([string]$text)
    return ([BitConverter]::ToString($sha.ComputeHash($bytes)) -replace '-','').ToLower()
  } finally { $sha.Dispose() }
}
function New-RandomHex([int]$byteCount) {
  $bytes = New-Object byte[] $byteCount
  $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
  try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
  return ([BitConverter]::ToString($bytes) -replace '-','').ToLower()
}
function Save-LanState {
  try {
    $tmp = $script:LanStateFile + '.tmp'
    $script:LanState | ConvertTo-Json -Compress -Depth 6 |
      Set-Content -Path $tmp -Encoding UTF8
    Move-Item $tmp $script:LanStateFile -Force
  } catch { Write-ServerLog "Khong luu duoc trang thai LAN: $($_.Exception.Message)" }
}
function Load-LanState {
  try {
    if (-not (Test-Path $script:LanStateFile -PathType Leaf)) { return }
    $raw = [IO.File]::ReadAllText($script:LanStateFile, [Text.Encoding]::UTF8) |
      ConvertFrom-Json
    $script:LanState.enabled = [bool]$raw.enabled
    $script:LanState.pairHash = [string]$raw.pairHash
    $script:LanState.codeHash = [string]$raw.codeHash
    $script:LanState.pairExpiresUtc = [string]$raw.pairExpiresUtc
    $script:LanState.lastBindError = [string]$raw.lastBindError
    $script:LanState.lastFirewallError = [string]$raw.lastFirewallError
    $sessions = New-Object System.Collections.ArrayList
    $now = [DateTime]::UtcNow
    foreach ($item in @($raw.sessions)) {
      if (-not $item -or -not $item.hash) { continue }
      $exp = [DateTime]::MinValue
      if ([DateTime]::TryParse([string]$item.expiresUtc, [ref]$exp) -and
          $exp.ToUniversalTime() -gt $now) {
        [void]$sessions.Add(@{ hash = [string]$item.hash;
          createdUtc = [string]$item.createdUtc;
          expiresUtc = [string]$item.expiresUtc; ip = [string]$item.ip })
      }
    }
    $script:LanState.sessions = $sessions
  } catch { Write-ServerLog "Khong doc duoc trang thai LAN: $($_.Exception.Message)" }
}
function New-LanPairing {
  $script:LanPairToken = New-RandomHex 24
  $n = [Convert]::ToInt32((New-RandomHex 3), 16) % 1000000
  $script:LanPairCode = $n.ToString('000000')
  $script:LanState.pairHash = Get-Sha256Hex $script:LanPairToken
  $script:LanState.codeHash = Get-Sha256Hex $script:LanPairCode
  $script:LanState.pairExpiresUtc =
    [DateTime]::UtcNow.AddMinutes(10).ToString('o')
  $script:PairAttempts = @{}
  Save-LanState
}
function Clear-LanPairing {
  $script:LanPairToken = ''; $script:LanPairCode = ''
  $script:LanState.pairHash = ''; $script:LanState.codeHash = ''
  $script:LanState.pairExpiresUtc = ''
}
function Test-PrivateIPv4([string]$ip) {
  $parts = @($ip -split '\.')
  if ($parts.Count -ne 4) { return $false }
  $nums = @()
  foreach ($part in $parts) {
    $v = 0
    if (-not [int]::TryParse($part, [ref]$v) -or $v -lt 0 -or $v -gt 255) {
      return $false
    }
    $nums += $v
  }
  if ($nums[0] -eq 10) { return $true }
  if ($nums[0] -eq 172 -and $nums[1] -ge 16 -and $nums[1] -le 31) { return $true }
  if ($nums[0] -eq 192 -and $nums[1] -eq 168) { return $true }
  return $false
}
$script:LanCandidatesCache = $null
$script:LanCandidatesCacheAt = [DateTime]::MinValue
function Get-LanCandidates {
  # Cache 30 giay: Get-NetIPConfiguration co the cham, goi moi lan mo
  # modal/trang thai LAN se chan vong lap server mot luc, request khac
  # xep hang sau http.sys de sinh cam giac treo/503.
  if ($script:LanCandidatesCache -and
      ((Get-Date) - $script:LanCandidatesCacheAt).TotalSeconds -lt 30) {
    return @($script:LanCandidatesCache)
  }
  $found = @{}
  try {
    if (Get-Command Get-NetIPConfiguration -ErrorAction SilentlyContinue) {
      foreach ($cfg in @(Get-NetIPConfiguration -ErrorAction SilentlyContinue)) {
        $alias = [string]$cfg.InterfaceAlias
        $hasGateway = $null -ne $cfg.IPv4DefaultGateway
        foreach ($addr in @($cfg.IPv4Address)) {
          $ip = [string]$addr.IPAddress
          if (-not (Test-PrivateIPv4 $ip)) { continue }
          $score = 100
          if ($hasGateway) { $score += 60 }
          if ($alias -match '(?i)wi-?fi|wlan|ethernet') { $score += 25 }
          if ($alias -match '(?i)vmware|hyper-v|virtualbox|vethernet|docker|wsl|loopback|tailscale|vpn') {
            $score -= 80
          }
          if (-not $found.ContainsKey($ip) -or $found[$ip].score -lt $score) {
            $found[$ip] = @{ ip = $ip; alias = $alias; gateway = [bool]$hasGateway;
              score = $score }
          }
        }
      }
    }
  } catch {}
  if ($found.Count -eq 0) {
    try {
      foreach ($addr in [Net.Dns]::GetHostAddresses([Net.Dns]::GetHostName())) {
        $ip = $addr.ToString()
        if ($addr.AddressFamily -eq [Net.Sockets.AddressFamily]::InterNetwork -and
            (Test-PrivateIPv4 $ip)) {
          $found[$ip] = @{ ip = $ip; alias = ''; gateway = $false; score = 50 }
        }
      }
    } catch {}
  }
  $result = @($found.Values |
    Sort-Object @{ Expression = 'score'; Descending = $true })
  $script:LanCandidatesCache = $result
  $script:LanCandidatesCacheAt = Get-Date
  return @($result)
}
function Get-PrimaryLanIp {
  $c = @(Get-LanCandidates)
  if ($c.Count -gt 0) { return [string]$c[0].ip }
  return ''
}
function Get-RemoteIp($ctx) {
  try {
    if ($ctx.Request.RemoteEndPoint -and $ctx.Request.RemoteEndPoint.Address) {
      return $ctx.Request.RemoteEndPoint.Address.ToString()
    }
  } catch {}
  return ''
}
function Test-LoopbackIp([string]$ip) {
  return ($ip -eq '127.0.0.1' -or $ip -eq '::1' -or
    $ip -eq '0:0:0:0:0:0:0:1' -or $ip -like '::ffff:127.*')
}
function Get-CookieValue($ctx, [string]$name) {
  $header = [string]$ctx.Request.Headers['Cookie']
  foreach ($part in @($header -split ';')) {
    $kv = @($part.Trim() -split '=', 2)
    if ($kv.Count -eq 2 -and $kv[0] -eq $name) {
      return [Uri]::UnescapeDataString($kv[1])
    }
  }
  return ''
}
function Get-LanSession($ctx) {
  if (-not $script:LanState.enabled) { return $null }
  $raw = Get-CookieValue $ctx 'mvs_lan'
  if (-not $raw -or $raw.Length -lt 32) { return $null }
  $hash = Get-Sha256Hex $raw
  $now = [DateTime]::UtcNow
  foreach ($session in @($script:LanState.sessions)) {
    if ([string]$session.hash -ne $hash) { continue }
    $exp = [DateTime]::MinValue
    if (-not [DateTime]::TryParse([string]$session.expiresUtc, [ref]$exp) -or
        $exp.ToUniversalTime() -le $now) { return $null }
    $session.ip = Get-RemoteIp $ctx
    return $session
  }
  return $null
}
function Test-OriginAllowed($ctx, [int]$serverPort) {
  $origin = [string]$ctx.Request.Headers['Origin']
  if (-not $origin) { return $true }
  try {
    $uri = [Uri]$origin
    if ($uri.Scheme -ne 'http' -or $uri.Port -ne $serverPort) { return $false }
    $hostHeader = [string]$ctx.Request.Headers['Host']
    return ($uri.Authority -eq $hostHeader)
  } catch { return $false }
}
function Get-LanPairUrl([int]$serverPort) {
  if (-not $script:LanIp -or -not $script:LanPairToken) { return '' }
  return "http://$($script:LanIp):$serverPort/pair#t=$($script:LanPairToken)"
}
function Get-LanStatusObject([int]$serverPort, [bool]$full) {
  $candidates = @(Get-LanCandidates | ForEach-Object {
    @{ ip = [string]$_.ip; alias = [string]$_.alias;
       gateway = [bool]$_.gateway } })
  $effectiveBindError = if ($script:LanBindError) {
    [string]$script:LanBindError
  } else { [string]$script:LanState.lastBindError }
  $obj = @{ ok = $true; enabled = [bool]$script:LanState.enabled;
    bound = [bool]$script:LanBound; ip = [string]$script:LanIp;
    port = $serverPort; candidates = $candidates;
    devices = @($script:LanState.sessions).Count;
    bindError = $effectiveBindError;
    # LAN tu tat khi bind loi luc khoi dong (fail-safe v1.1.4): giao dien
    # van hien canh bao + nut Cap quyen/Thu lai du enabled=false.
    autoDisabled = [bool](-not $script:LanState.enabled -and $effectiveBindError);
    state = if (-not $script:LanState.enabled) { 'off' } elseif ($script:LanBound) { 'bound' } else { 'failed' };
    firewallError = [string]$script:LanState.lastFirewallError;
    projectNote = 'Du an tren iPhone luu rieng theo dia chi LAN, chua tu dong bo voi PC. Dung xuat/nhap JSON de chuyen du an.' }
  if ($full) {
    $obj.pairUrl = Get-LanPairUrl $serverPort
    $obj.pairCode = [string]$script:LanPairCode
    $obj.pairExpiresUtc = [string]$script:LanState.pairExpiresUtc
    $obj.lanUrl = if ($script:LanIp) { "http://$($script:LanIp):$serverPort/" } else { '' }
    $obj.firewallCommand = "netsh advfirewall firewall add rule name=`"MV Whisk Studio LAN`" dir=in action=allow protocol=TCP localport=$serverPort profile=private"
    # TUYET DOI khong URL ACL wildcard http://+:8765/: reserved URL
    # wildcard con sot ma khong listener se khien http.sys tra 503 cho
    # localhost:8765 va chan bind prefix localhost (chan doan that may
    # lee v1.1.3). Localhost khong can ACL; LAN chi ACL IP cu the.
    $obj.urlAclCommand = if ($script:LanIp) {
      "netsh http add urlacl url=http://$($script:LanIp):$serverPort/ user=`"$env:USERDOMAIN\$env:USERNAME`""
    } else { '' }
  }
  return $obj
}
function Restart-ServerProcess([int]$serverPort) {
  # Luon quay ve cong co dinh 8765 (origin du an PC), server moi cho PID
  # server cu thoat han roi moi bind, khong start chong gay conflict prefix.
  $serverScript = Join-Path $root 'server.ps1'
  $argList = @('-NoProfile','-ExecutionPolicy','Bypass','-WindowStyle','Hidden',
    '-File', $serverScript, '-PreferredPort', '8765',
    '-NoBrowser','-LanRestart','-WaitForPid', [string]$PID)
  Start-Process -FilePath 'powershell.exe' -ArgumentList (Join-Args $argList) `
    -WorkingDirectory $root -WindowStyle Hidden | Out-Null
}
function Try-AddLanFirewallRule([int]$serverPort) {
  try {
    if (-not (Get-Command New-NetFirewallRule -ErrorAction SilentlyContinue)) {
      throw 'Windows Firewall cmdlet khong san sang'
    }
    $existing = Get-NetFirewallRule -DisplayName 'MV Whisk Studio LAN' `
      -ErrorAction SilentlyContinue
    if (-not $existing) {
      New-NetFirewallRule -DisplayName 'MV Whisk Studio LAN' -Direction Inbound `
        -Protocol TCP -LocalPort $serverPort -Profile Private -Action Allow `
        -ErrorAction Stop | Out-Null
    }
    $script:LanState.lastFirewallError = ''
  } catch {
    $script:LanState.lastFirewallError = [string]$_.Exception.Message
  }
  Save-LanState
}
function Start-LanGrant([int]$serverPort) {
  if (-not $script:LanIp) {
    throw 'Chua do duoc IP mang nha nen khong cap quyen URL ACL duoc. Kiem tra PC da noi WiFi/Ethernet roi thu lai. Tool khong tao URL ACL wildcard http://+:8765/ vi reserved URL sot se lam localhost tra HTTP 503.'
  }
  $user = "$env:USERDOMAIN\$env:USERNAME"
  $aclHost = [string]$script:LanIp
  $grantFile = Join-Path $script:LanDataDir 'grant-lan.ps1'
  $content = @"
netsh advfirewall firewall add rule name="MV Whisk Studio LAN" dir=in action=allow protocol=TCP localport=$serverPort profile=private
netsh http add urlacl url=http://${aclHost}:$serverPort/ user="$user"
"@
  [IO.File]::WriteAllText($grantFile, $content, [Text.Encoding]::UTF8)
  Start-Process -FilePath 'powershell.exe' -Verb RunAs -WindowStyle Hidden `
    -ArgumentList (Join-Args @('-NoProfile','-ExecutionPolicy','Bypass',
      '-File', $grantFile)) | Out-Null
}
function Get-UrlAclReservations {
  # Doc Reserved URL + User tu netsh. Chi de chan doan/sua dung ACL cua
  # tool; khong tu xoa ACL cua ung dung khac (user khong khop).
  $result = @()
  try {
    $out = & netsh.exe http show urlacl 2>$null
    $current = $null
    foreach ($line in @($out)) {
      $text = [string]$line
      if ($text -match 'Reserved URL\s*:\s*(\S+)') {
        if ($current) { $result += $current }
        $current = @{ url = $Matches[1].Trim(); user = '' }
      } elseif ($current -and $text -match '^\s*User:\s*(.+?)\s*$') {
        $current.user = $Matches[1].Trim()
      }
    }
    if ($current) { $result += $current }
  } catch {}
  return @($result)
}
function Test-UrlAclOwnerIsCurrentUser([string]$owner) {
  if (-not $owner) { return $false }
  $full = "$env:USERDOMAIN\$env:USERNAME"
  return ($owner -ieq $full -or $owner -ieq $env:USERNAME)
}
function Get-StaleWildcardUrlAcls {
  # Reserved URL wildcard http://+:8765/ (va 8766/8767 du phong) con sot
  # ma khong listener: http.sys tra 503 cho localhost:8765 va chan bind
  # prefix localhost. Chi danh dau sua khi User khop user hien tai
  # (ACL do nut Cap quyen cua tool tao); user khac/Everyone thi khong
  # tu xoa, chi huong dan thu cong trong README/MessageBox.
  $stale = @()
  foreach ($res in @(Get-UrlAclReservations)) {
    if ([string]$res.url -match '^http://\+:(8765|8766|8767)/$') {
      $stale += @{ url = [string]$res.url; user = [string]$res.user;
        mine = [bool](Test-UrlAclOwnerIsCurrentUser ([string]$res.user)) }
    }
  }
  return @($stale)
}
function Invoke-UrlAclRepair($staleMine) {
  # UAC ro rang, chi xoa dung cac Reserved URL wildcard da liet ke va
  # thuoc user hien tai. Khong xoa ACL localhost/127.0.0.1/IP LAN hay
  # ACL cua ung dung khac. Ghi nhat ky truoc/sau de chan doan.
  $repairFile = Join-Path $script:LanDataDir 'repair-urlacl.ps1'
  $repairLog = Join-Path $root 'urlacl-repair.log'
  $lines = @(
    "`$log = '$repairLog'",
    "'--- Truoc khi sua ---' | Out-File `$log -Append -Encoding UTF8",
    "netsh http show urlacl | Out-File `$log -Append -Encoding UTF8",
    "netsh http show servicestate | Out-File `$log -Append -Encoding UTF8")
  foreach ($item in @($staleMine)) {
    $lines += "netsh http delete urlacl url=$($item.url) | Out-File `$log -Append -Encoding UTF8"
  }
  $lines += @(
    "'--- Sau khi sua ---' | Out-File `$log -Append -Encoding UTF8",
    "netsh http show urlacl | Out-File `$log -Append -Encoding UTF8")
  [IO.File]::WriteAllText($repairFile, ($lines -join "`r`n"),
    [Text.Encoding]::UTF8)
  $proc = Start-Process -FilePath 'powershell.exe' -Verb RunAs -Wait -PassThru `
    -WindowStyle Hidden -ArgumentList (Join-Args @(
      '-NoProfile','-ExecutionPolicy','Bypass','-File', $repairFile))
  return ($proc.ExitCode -eq 0)
}
function Repair-StaleWildcardUrlAclIfNeeded {
  # Chi goi khi health 8765 la http503/refused va khong co server khoe:
  # reserved URL wildcard khong listener la nguyen nhan 503 da chan doan
  # that (netstat chi TIME_WAIT [::1], servicestate khong co 8765).
  $stale = @(Get-StaleWildcardUrlAcls)
  if ($stale.Count -eq 0) { return $false }
  foreach ($item in $stale) {
    Write-ServerLog "Phat hien Reserved URL $($item.url) (User: $($item.user)) con sot trong http.sys; reserved URL khong listener khien localhost tra HTTP 503 va chan bind prefix localhost."
  }
  $mine = @($stale | Where-Object { $_.mine })
  if ($mine.Count -eq 0) {
    Write-ServerLog 'URL ACL wildcard khong thuoc user hien tai nen khong tu xoa (co the cua ung dung khac). Xem README muc khac phuc HTTP 503 de xu ly thu cong neu chac chan ACL do tool tao.'
    return $false
  }
  $declinedFile = Join-Path $script:LanDataDir 'urlacl-repair-declined.txt'
  try {
    if (Test-Path $declinedFile -PathType Leaf) {
      $when = [DateTime]::Parse([IO.File]::ReadAllText($declinedFile).Trim())
      if (([DateTime]::UtcNow - $when.ToUniversalTime()).TotalHours -lt 24) {
        Write-ServerLog 'Da hoi sua URL ACL wildcard trong 24 gio va nguoi dung chua dong y; khong hoi lai, thu bind/fallback nhu thuong.'
        return $false
      }
    }
  } catch {}
  $urls = ($mine | ForEach-Object { $_.url }) -join ', '
  $answer = $null
  try {
    Add-Type -AssemblyName System.Windows.Forms
    $answer = [System.Windows.Forms.MessageBox]::Show(
      ("MV Whisk Studio phát hiện đăng ký cổng cũ trong Windows (http.sys) " +
       "khiến localhost:8765 trả HTTP 503:`r`n`r`n" + $urls +
       "`r`n(User: " + $mine[0].user + ")`r`n`r`n" +
       "Bấm Yes để Windows hỏi quyền Admin (UAC) và xóa đúng đăng ký " +
       "wildcard này của tool, rồi mở tool ở localhost:8765. " +
       "Không xóa URL ACL của ứng dụng khác.`r`n" +
       "Bấm No để bỏ qua (tool sẽ thử cổng dự phòng)."),
      'MV Whisk Studio — sửa cổng 8765 (HTTP 503)',
      [System.Windows.Forms.MessageBoxButtons]::YesNo,
      [System.Windows.Forms.MessageBoxIcon]::Warning)
  } catch {}
  if ($answer -ne [System.Windows.Forms.DialogResult]::Yes) {
    try {
      [IO.File]::WriteAllText($declinedFile,
        [DateTime]::UtcNow.ToString('o'), [Text.Encoding]::UTF8)
    } catch {}
    Write-ServerLog 'Nguoi dung chua dong y xoa URL ACL wildcard sot; khong tu xoa, thu bind/fallback.'
    return $false
  }
  try {
    $okRepair = Invoke-UrlAclRepair $mine
    Write-ServerLog "Da chay sua URL ACL wildcard qua UAC (ket qua: $okRepair). Nhat ky: urlacl-repair.log trong thu muc cai dat."
    Start-Sleep -Milliseconds 700
    return [bool]$okRepair
  } catch {
    Write-ServerLog "Khong sua duoc URL ACL wildcard: $($_.Exception.Message)"
    return $false
  }
}
function Send-PairPage($ctx, [int]$status) {
  $html = @'
<!doctype html><html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="MV Whisk">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<title>Ghép nối Tool Tạo Video Master</title>
<style>body{margin:0;font-family:-apple-system,system-ui,sans-serif;background:#0f0f12;color:#f4f4f5;
padding:max(24px,env(safe-area-inset-top)) 20px max(24px,env(safe-area-inset-bottom))}
.card{max-width:430px;margin:8vh auto;background:#1b1b21;border:1px solid #333;border-radius:20px;padding:24px}
h1{font-size:24px;margin:0 0 10px}p{line-height:1.55;color:#c9c9d1}label{display:block;margin:18px 0 8px;font-weight:600}
input{width:100%;box-sizing:border-box;font-size:22px;letter-spacing:6px;text-align:center;padding:14px;
border-radius:12px;border:1px solid #444;background:#111;color:#fff}button{width:100%;min-height:52px;margin-top:14px;
border:0;border-radius:12px;background:#f97316;color:#fff;font-size:17px;font-weight:700}
#msg{min-height:24px;color:#fca5a5}.note{font-size:14px}</style></head>
<body><main class="card"><h1>📱 Ghép nối iPhone</h1>
<p>Quét mã QR trên PC sẽ tự ghép nối. Nếu nhập tay, gõ mã 6 số đang hiện trong mục
<b>iPhone cùng WiFi</b> trên PC. Mã chỉ dùng một lần và hết hạn sau 10 phút.</p>
<label for="code">Mã ghép nối 6 số</label>
<input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000">
<button id="go" type="button">Ghép nối</button><p id="msg" role="alert"></p>
<p class="note">PC phải đang mở Tool Tạo Video Master và API local. Dự án trên iPhone lưu riêng,
chưa tự đồng bộ với PC.</p></main>
<script>
var msg=document.getElementById('msg');
function pair(payload){
  msg.textContent='Đang ghép nối…';
  fetch('/api/lan/pair',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(payload)}).then(function(r){return r.json().then(function(d){
      if(!r.ok)throw new Error(d.error||('HTTP '+r.status));return d})})
  .then(function(){history.replaceState(null,'','/');location.replace('/')})
  .catch(function(e){msg.textContent=e.message||String(e)});
}
document.getElementById('go').addEventListener('click',function(){
  var code=document.getElementById('code').value.replace(/\D/g,'');
  if(code.length!==6){msg.textContent='Hãy nhập đủ mã 6 số trên PC.';return}
  pair({code:code});
});
var m=location.hash.match(/[#&]t=([A-Za-z0-9_-]+)/);
if(m){history.replaceState(null,'','/pair');pair({token:m[1]})}
</script></body></html>
'@
  Send-Bytes $ctx $status 'text/html; charset=utf-8' `
    ([Text.Encoding]::UTF8.GetBytes($html))
}
function Test-ApiProxyPath([string]$path) {
  if ($path -notmatch '^/api-proxy/v1(/[A-Za-z0-9._~!$&''()*+,;=:@%/-]*)?$') {
    return $false
  }
  $lower = $path.ToLower()
  if ($lower.Contains('..') -or $lower.Contains('%2e') -or
      $lower.Contains('%2f') -or $lower.Contains('%5c') -or
      $lower.Contains('\')) { return $false }
  return $true
}
$script:ApiProxyCode = @'
function Invoke-ApiProxy($ctx, [string]$target) {
  try {
    $req = [Net.HttpWebRequest]::Create($target)
    $req.Method = $ctx.Request.HttpMethod
    $req.AllowAutoRedirect = $false
    $req.Timeout = 900000
    $req.ReadWriteTimeout = 900000
    $req.KeepAlive = $false
    $auth = $ctx.Request.Headers['Authorization']
    if ($auth) { $req.Headers['Authorization'] = $auth }
    $accept = $ctx.Request.Headers['Accept']
    if ($accept) { $req.Accept = $accept }
    $ua = $ctx.Request.Headers['User-Agent']
    if ($ua) { $req.UserAgent = $ua }
    if ($ctx.Request.ContentType) { $req.ContentType = $ctx.Request.ContentType }
    if ($ctx.Request.HasEntityBody) {
      if ($ctx.Request.ContentLength64 -ge 0) {
        $req.ContentLength = $ctx.Request.ContentLength64
      } else { $req.SendChunked = $true }
      $out = $req.GetRequestStream()
      try { $ctx.Request.InputStream.CopyTo($out, 65536) }
      finally { $out.Dispose() }
    }
    $resp = $null
    try { $resp = $req.GetResponse() }
    catch [Net.WebException] {
      if ($_.Exception.Response) { $resp = $_.Exception.Response }
      else { throw }
    }
    try {
      $ctx.Response.StatusCode = [int]$resp.StatusCode
      if ($resp.ContentType) { $ctx.Response.ContentType = $resp.ContentType }
      $ctx.Response.Headers.Add('Cache-Control','no-cache')
      $location = $resp.Headers['Location']
      if ($location) {
        if ($location -match '^https?://(127\.0\.0\.1|localhost):18610(/v1/.*)$') {
          $location = '/api-proxy' + $Matches[2]
        }
        $ctx.Response.Headers.Add('Location', $location)
      }
      $disposition = $resp.Headers['Content-Disposition']
      if ($disposition) {
        $ctx.Response.Headers.Add('Content-Disposition', $disposition)
      }
      $stream = $resp.GetResponseStream()
      if ($stream) {
        $buf = New-Object byte[] 65536
        while (($n = $stream.Read($buf, 0, $buf.Length)) -gt 0) {
          $ctx.Response.OutputStream.Write($buf, 0, $n)
          $ctx.Response.OutputStream.Flush()
        }
        $stream.Dispose()
      }
    } finally { $resp.Close() }
  } catch {
    try {
      $msg = 'Khong goi duoc API local tren PC (127.0.0.1:18610). ' +
        'Hay kiem tra PC dang mo API va dung cong 18610, roi thu lai.'
      $json = @{ ok = $false; error = $msg } | ConvertTo-Json -Compress
      $bytes = [Text.Encoding]::UTF8.GetBytes($json)
      $ctx.Response.StatusCode = 502
      $ctx.Response.ContentType = 'application/json; charset=utf-8'
      $ctx.Response.ContentLength64 = $bytes.Length
      $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    } catch {}
  } finally {
    try { $ctx.Response.OutputStream.Close() } catch {}
  }
}
'@
Invoke-Expression $script:ApiProxyCode
function Start-ApiProxyAsync($ctx, [string]$target) {
  # Proxy chay runspace rieng de tao anh/chat stream dai khong chan
  # heartbeat, trang thai xuat native va cac tab khac.
  for ($i = $script:ProxyTasks.Count - 1; $i -ge 0; $i--) {
    if ($script:ProxyTasks[$i].Handle.IsCompleted) {
      try { $script:ProxyTasks[$i].PowerShell.EndInvoke($script:ProxyTasks[$i].Handle) } catch {}
      try { $script:ProxyTasks[$i].PowerShell.Dispose() } catch {}
      $script:ProxyTasks.RemoveAt($i)
    }
  }
  $ps = [powershell]::Create()
  [void]$ps.AddScript($script:ApiProxyCode + "`nInvoke-ApiProxy `$args[0] `$args[1]")
  [void]$ps.AddArgument($ctx)
  [void]$ps.AddArgument($target)
  $handle = $ps.BeginInvoke()
  [void]$script:ProxyTasks.Add(@{ PowerShell = $ps; Handle = $handle })
}
Load-LanState
if ($script:LanState.enabled -and -not $script:LanPairToken) {
  # Token ghep noi chi giu trong RAM; khoi dong lai thi cap QR/ma moi,
  # phien iPhone da ghep (hash trong file trang thai) van dung duoc.
  New-LanPairing
}

function Stop-JobProcess($job) {
  if ($job.Proc -and -not $job.Proc.HasExited) {
    try { Stop-Process -Id $job.Proc.Id -Force -ErrorAction SilentlyContinue } catch {}
  }
}

function Protect-LogLine([string]$line) {
  $out = [string]$line
  $out = $out -replace "`e\[[0-9;]*m", ''
  $out = $out -replace '(?i)Bearer\s+[A-Za-z0-9._~+\/-]+', 'Bearer [an]'
  $out = $out -replace '(?i)((?:api[_-]?key|access[_-]?token|token|authorization)\s*[:=]\s*)\S+', '$1[an]'
  $out = $out -replace '[A-Za-z]:\\(?:[^\\\s]+\\)*[^\\\s]*', '[duong dan]'
  $out = $out -replace '\\\\[^\s]+', '[duong dan]'
  $out = $out.Trim()
  if ($out.Length -gt 300) { $out = $out.Substring(0,297) + '...' }
  return $out
}
function Test-FfmpegOutputSummary([string]$line) {
  return ($line -match '(?i)\[out#\d+/[^\]]+\].*\bmuxing overhead:' -or
    $line -match '(?i)\bvideo:\d+(\.\d+)?\s*KiB\b.*\baudio:\d+(\.\d+)?\s*KiB\b.*\bmuxing overhead:')
}
function Get-FfmpegErrorTail($lines) {
  $clean = @(); $errors = @(); $decodeErrors = @()
  $statsRe = '(?i)(\bframe=\s*\d+.*\bfps=|\[libx264\s+@[^\]]+\]\s*(mb\s+[IPB]\b|coded\s+y\b|i16\b|i8c\b|kb/s:|frame\s+[IPB]:|ref\s+P\b|Weighted\s+P-Frames|consecutive\s+B-frames|SSIM\b|PSNR\b|using cpu capabilities|profile\s|options:))'
  $decodeRe = '(?i)(error while decoding|decode_slice_header|concealing errors|invalid data|corrupt|missing picture|error count|decoding error|failed to decode)'
  $errorRe = '(?i)(\berror\b|\bfailed\b|\binvalid\b|non monotonically|\bDTS\b|\bPTS\b|\bmux(er|ing)?\b|av_interleaved_write_frame|conversion failed|no space|permission|unable|could not|corrupt|timestamp)'
  foreach ($line in @($lines)) {
    $out = Protect-LogLine ([string]$line)
    if (-not $out) { continue }
    if ($out -match '(?i)^ffmpeg version\b') { continue }
    if ($out -match '(?i)^(built with|configuration:)') { continue }
    if ($out -match '(?i)^lib(?:av|sw|postproc)[a-z]*\s+\d') { continue }
    if ($out -match $statsRe) { continue }
    if (Test-FfmpegOutputSummary $out) { continue }
    if ($clean.Count -gt 0 -and $clean[$clean.Count-1] -eq $out) { continue }
    $clean += $out
    if ($out -match $decodeRe) { $decodeErrors += $out }
    elseif ($out -match $errorRe) { $errors += $out }
  }
  $picked = if ($decodeErrors.Count -gt 0) { @($decodeErrors) }
    elseif ($errors.Count -gt 0) { @($errors) } else { @($clean) }
  if ($picked.Count -gt 5) { $picked = @($picked[($picked.Count-5)..($picked.Count-1)]) }
  return @($picked)
}
function Get-JobStatus($job) {
  if ($job.Proc -and $job.State -eq 'running' -and $job.Proc.HasExited) {
    try { $job.Proc.WaitForExit() } catch {}
    $job.ExitCode = $job.Proc.ExitCode
    if ($job.ExitCode -eq 0) { $job.State = 'done' }
    else { $job.State = 'error'; $job.Error = "ffmpeg thoat ma $($job.ExitCode)" }
  }
  $tail = @(); $seq = 0; $errorTail = @()
  $outputName = [string]$job.OutputName; $outputSize = 0; $outputSummary = $false
  if ($outputName -and (Test-SafeName $outputName)) {
    try {
      $outputFile = Join-Path $job.Dir $outputName
      if (Test-Path $outputFile -PathType Leaf) {
        $outputSize = [long](Get-Item $outputFile).Length
      }
    } catch {}
  }
  if ($job.LogFile -and (Test-Path $job.LogFile)) {
    try {
      $seq = (Get-Item $job.LogFile).Length
      $tail = @(Get-Content $job.LogFile -Tail 30 -ErrorAction SilentlyContinue |
        ForEach-Object { [string]$_ })
      if ($job.State -eq 'error') {
        $wide = @(Get-Content $job.LogFile -Tail 120 -ErrorAction SilentlyContinue |
          ForEach-Object { [string]$_ })
        $errorTail = @(Get-FfmpegErrorTail $wide)
        foreach ($line in $wide) {
          if (Test-FfmpegOutputSummary ([string]$line)) {
            $outputSummary = $true; break
          }
        }
      }
    } catch {}
  }
  return @{ ok = $true; state = $job.State; exitCode = $job.ExitCode;
            error = $job.Error; step = $job.Step; logTail = $tail; logSeq = $seq;
            errorTail = $errorTail; outputName = $outputName;
            outputSize = $outputSize; outputSummary = $outputSummary }
}

function Stop-AllNativeJobs {
  foreach ($job in @($script:Jobs.Values)) {
    try { Stop-JobProcess $job } catch {}
  }
}
function Test-HeartbeatShutdown {
  $now = Get-Date
  if ($script:EverHeartbeat) {
    # Tab nen bi trinh duyet bop timer (heartbeat co the thua 1 lan/phut
    # hoac dong bang han) nen "con song" tinh trong 180 giay, khong phai 15.
    foreach ($seen in @($script:HeartbeatClients.Values)) {
      if (($now - $seen).TotalSeconds -le 180) { return $false }
    }
    # Dong tab/trinh duyet that: client bao close qua pagehide. Cho 45 giay
    # de reload/nang cap noi lai; khong ai noi lai thi tat sach nhu lee muon.
    if ($script:HeartbeatClosingAt) {
      return ((($now - $script:HeartbeatClosingAt).TotalSeconds -gt 45) -and
        ((($now - $script:LastActivityAt).TotalSeconds -gt 45)))
    }
    # Khong co tin hieu dong (tab nen/dong bang/trinh duyet treo): giu server
    # song de quay lai dung tiep; chi tat sau 4 gio im lang hoan toan.
    return ((($now - $script:LastActivityAt).TotalSeconds -gt 14400))
  }
  # Chua tab nao ket noi: an han 2 phut cho trinh duyet mo/cap nhat reload.
  return (($now - $script:ServerStartedAt).TotalSeconds -gt 120)
}
# Khoa mot instance bang named mutex: hai lan bam shortcut/restart cung luc
# khong the cung bind prefix. Nhung mutex/PID con ton tai KHONG co nghia
# server khoe: health check that phan biet ok / refused / http503 http.sys.
# Mutex giu boi tien trinh treo + health fail thi don dung tien trinh tool
# da ghi/command line server.ps1 roi start lai, khong mo trinh duyet vao
# cong chet roi im lang (loi that v1.1.3: ERR_CONNECTION_REFUSED, HTTP 503).
$script:ServerMutex = New-Object System.Threading.Mutex($false, 'Local\MVWhiskStudioServer')
$script:ServerMutexHeld = $false
try {
  $script:ServerMutexHeld = $script:ServerMutex.WaitOne($(if ($LanRestart) { 10000 } else { 0 }))
} catch [System.Threading.AbandonedMutexException] {
  $script:ServerMutexHeld = $true
} catch {}
function Wait-ServerMutex([int]$seconds) {
  if ($script:ServerMutexHeld) { return $true }
  try {
    $script:ServerMutexHeld = $script:ServerMutex.WaitOne($seconds * 1000)
  } catch [System.Threading.AbandonedMutexException] {
    $script:ServerMutexHeld = $true
  } catch {}
  return [bool]$script:ServerMutexHeld
}
$recorded = Get-RecordedServer
$checkPorts = @(8765)
if ($recorded -and [int]$recorded.port -gt 0) {
  $checkPorts = @(@(8765, [int]$recorded.port) | Select-Object -Unique)
}
if ($LanRestart -and -not $script:ServerMutexHeld) {
  # Server cu chua nha khoa sau 10 giay: neu no van phuc vu khoe thi giu
  # nguyen (tool tren PC van dung duoc); neu health fail/503 thi do la
  # tien trinh treo giu prefix, don sach roi bind lai thay vi bo cuoc
  # de lai khong server nao nghe (connection refused/503).
  $health = Wait-ServerHealth $checkPorts 5
  if ($health.state -eq 'ok') {
    Write-ServerLog "Restart LAN: server cu van khoe o cong $($health.port) (v$($health.version)); khong start chong."
    return
  }
  Write-ServerLog "Restart LAN: health cong 8765 la '$($health.state)' va khoa mot-instance chua nha; don server tool treo roi bind lai."
  [void](Stop-StaleToolServers 'restart LAN, health fail/503, mutex chua nha')
  if (-not (Wait-ServerMutex 10)) {
    $health = Wait-ServerHealth $checkPorts 5
    if ($health.state -eq 'ok') {
      Write-ServerLog "Restart LAN: server khac da len o cong $($health.port); khong start chong."
      return
    }
    Write-ServerLog 'Restart LAN: khong lay duoc khoa mot-instance va health van fail.'
    Show-StartupError ("Server local không khởi động lại được (cổng 8765 trả $($health.state)). " +
      "Hãy đóng hết tab tool, chờ 15 giây rồi mở lại shortcut MV Whisk Studio.")
    exit 1
  }
}
if (-not $LanRestart) {
  # Bam shortcut nhieu lan khong sinh them server an: health that ok o
  # cong co dinh 8765 (hoac cong du phong PID file ghi) thi chi mo lai
  # trinh duyet. Dang nang cap thi cho server moi len toi 30 giay, khong
  # don/start chen giua luc updater thay file.
  $healthWait = if (Test-UpdateInProgress) { 30 }
    elseif (-not $script:ServerMutexHeld) { 10 }
    elseif ($recorded -and (Test-ToolProcessAlive ([int]$recorded.pid))) { 10 }
    else { 0 }
  $health = Wait-ServerHealth $checkPorts $healthWait
  if ($health.state -eq 'ok') {
    Write-ServerLog "Server da chay o cong $($health.port) (v$($health.version)); chi mo lai trinh duyet."
    if (-not $NoBrowser) { Start-Process "http://localhost:$($health.port)/" }
    return
  }
  if ($health.state -eq 'http503') {
    Write-ServerLog 'Health cong 8765 tra HTTP 503 (http.sys con giu prefix/queue nhung khong co tien trinh phuc vu tu te; kha thi nhat server tool cu treo hoac queue sot sau bind LAN Access denied). Don tien trinh tool treo roi bind lai 8765.'
  }
  if (-not $script:ServerMutexHeld -or
      ($recorded -and (Test-ToolProcessAlive ([int]$recorded.pid))) -or
      $health.state -eq 'http503') {
    # Health fail sau khi da cho: tien trinh tool con song la treo (giu
    # mutex/prefix nhung khong phuc vu), don dung tien trinh cua tool
    # (PID file + command line server.ps1), khong kill process la.
    $stopped = Stop-StaleToolServers "health cong 8765 la '$($health.state)'"
    if ($stopped -gt 0) {
      # Cho http.sys giai phong prefix/queue cua tien trinh vua dung.
      Start-Sleep -Seconds 1
      $health = Wait-ServerHealth $checkPorts 3
      if ($health.state -eq 'ok') {
        Write-ServerLog "Server da len o cong $($health.port) (v$($health.version)); chi mo lai trinh duyet."
        if (-not $NoBrowser) { Start-Process "http://localhost:$($health.port)/" }
        return
      }
    }
    if (-not (Wait-ServerMutex 10)) {
      $health = Wait-ServerHealth $checkPorts 5
      if ($health.state -eq 'ok') {
        if (-not $NoBrowser) { Start-Process "http://localhost:$($health.port)/" }
        return
      }
      Write-ServerLog "Khong lay duoc khoa mot-instance, health cong 8765 la '$($health.state)'; bao loi thay vi mo trinh duyet vao cong chet."
      Show-StartupError ("Một tiến trình MV Whisk Studio khác đang giữ cổng nhưng không phản hồi " +
        "(localhost:8765 trả $($health.state)). Hãy đóng hết tab tool, chờ 15 giây, " +
        "mở lại shortcut; nếu vẫn lỗi, khởi động lại Windows để http.sys nhả hàng đợi cổng 8765.")
      exit 1
    }
  }
}
# LAN restart: cho server cu thoat han + giai phong prefix roi moi bind.
if ($WaitForPid -gt 0 -and $WaitForPid -ne $PID) {
  if (-not (Wait-ToolProcessExit $WaitForPid 10)) {
    Write-ServerLog "Server cu (PID $WaitForPid) chua thoat sau 10 giay; don dung tien trinh do roi bind cong 8765."
    try { Stop-Process -Id $WaitForPid -Force -ErrorAction SilentlyContinue } catch {}
    [void](Wait-ToolProcessExit $WaitForPid 10)
    Start-Sleep -Milliseconds 500
  }
}
# Reserved URL wildcard http://+:8765/ con sot (khong listener) la
# nguyen nhan HTTP 503 + bind localhost conflict da chan doan that:
# netstat chi TIME_WAIT [::1], servicestate khong co 8765. Nhan dien
# truoc khi bind; chi de nghi UAC xoa khi User ACL khop user hien tai.
[void](Repair-StaleWildcardUrlAclIfNeeded)
$port = 8765
$listener = $null
$script:LanIp = Get-PrimaryLanIp
if ($script:LanState.enabled -and -not $script:LanIp) {
  # Trang thai LAN cu enabled nhung khong con IP mang nha: tu tat LAN,
  # localhost van len truoc, giao dien hien canh bao + nut thu lai.
  $script:LanBindError = 'Khong tim thay dia chi IPv4 mang nha (192.168/10/172.16-31).'
  $script:LanState.enabled = $false
  $script:LanState.lastBindError = $script:LanBindError
  Clear-LanPairing
  Save-LanState
  Write-ServerLog "Tu tat iPhone cung WiFi khi khoi dong: $($script:LanBindError) Server localhost van mo binh thuong."
}
# Cong co dinh 8765 luon thu truoc va thu lai vai lan (http.sys nha
# prefix/queue sau khi tien trinh cu chet co the cham hon mot nhip).
# Chi khi 8765 that su bi ung dung la chiem (bind conflict + health
# khong phai server tool) moi fallback 8766/8767 va log canh bao origin
# khac. LAN restart cung vay: localhost phai len duoc, khong chet theo LAN.
$tryPorts = @(8765, 8766, 8767)
$lastBindError = ''
foreach ($tryPort in $tryPorts) {
  $wantLan = [bool]($script:LanState.enabled -and $script:LanIp)
  if ($wantLan) {
    try {
      $candidate = New-Object System.Net.HttpListener
      # Prefix khong trung: localhost + IP LAN. Khong them 127.0.0.1 vi
      # localhost da bao loopback, them vao gay conflict registration.
      $candidate.Prefixes.Add("http://localhost:$tryPort/")
      $candidate.Prefixes.Add("http://$($script:LanIp):$tryPort/")
      $candidate.Start()
      $listener = $candidate; $port = $tryPort; $script:LanBound = $true
      $script:LanBindError = ''
      $script:LanState.lastBindError = ''
      Save-LanState
      break
    } catch {
      # Fail-safe v1.1.4: bind LAN loi (Access denied URL ACL...) thi TU
      # TAT LAN trong state, log dung mot dong, tiep tuc phuc vu
      # localhost ngay ben duoi. Trang thai enabled cu khong duoc lam
      # server thoat hay lap loi moi lan mo shortcut. Giao dien hien
      # canh bao LAN da tu tat + nut Cap quyen/Thu lai.
      $script:LanBindError = [string]$_.Exception.Message
      $lastBindError = $script:LanBindError
      Write-ServerLog "Khong bind duoc LAN $($script:LanIp):$tryPort - $($script:LanBindError) Tu tat iPhone cung WiFi, server localhost van mo."
      $script:LanState.enabled = $false
      $script:LanState.lastBindError = $script:LanBindError
      Clear-LanPairing
      Save-LanState
      try { $candidate.Close() } catch {}
      Start-Sleep -Milliseconds 500
    }
  }
  $localhostAttempts = if ($tryPort -eq 8765) { 6 } else { 2 }
  for ($attempt = 1; $attempt -le $localhostAttempts; $attempt++) {
    try {
      $candidate = New-Object System.Net.HttpListener
      $candidate.Prefixes.Add("http://localhost:$tryPort/")
      $candidate.Start()
      $listener = $candidate; $port = $tryPort; $script:LanBound = $false
      break
    } catch {
      $lastBindError = [string]$_.Exception.Message
      try { $candidate.Close() } catch {}
      $listener = $null
      if ($attempt -lt $localhostAttempts) {
        # Prefix/queue http.sys cua tien trinh cu vua chet co the chua
        # nha het; cho mot nhip roi thu lai cung cong 8765 truoc khi
        # nghi den cong du phong.
        Start-Sleep -Milliseconds 700
      }
    }
  }
  if ($listener) { break }
  $health = Test-ServerHealth $tryPort
  if ($health.state -eq 'ok') {
    Write-ServerLog "Cong $tryPort da co server MV Whisk Studio khoe (v$($health.version)); chi mo lai trinh duyet."
    if (-not $NoBrowser) { Start-Process "http://localhost:$tryPort/" }
    return
  }
  if ($tryPort -eq 8765) {
    Write-ServerLog "Khong bind duoc localhost:8765 sau $localhostAttempts lan thu (health: $($health.state)) - $lastBindError. Thu cong du phong 8766/8767, origin se khac localhost:8765; trang du phong se tu chuyen ve 8765 khi cong chuan len lai."
  }
}
if (-not $listener) {
  if ($script:LanBindError) {
    $script:LanState.lastBindError = [string]$script:LanBindError
    Save-LanState
  }
  Write-ServerLog "LOI khoi dong: khong mo duoc cong nao (8765/8766/8767). Loi bind cuoi: $lastBindError"
  Show-StartupError ("Không mở được cổng local 8765/8766/8767.`r`n`r`n" +
    $lastBindError + "`r`n`r`nKiểm tra bằng PowerShell: netstat -ano | findstr :8765 ; " +
    "netsh http show urlacl ; netsh http show servicestate. " +
    "Đừng xóa URL ACL của ứng dụng khác; chỉ sửa đăng ký thuộc MV Whisk Studio.")
  exit 1
}
$script:Listening = $true
$script:ServerStartedAt = Get-Date
$script:LastActivityAt = Get-Date
Save-ServerPidFile $port
$prefix = "http://localhost:$port/"
Write-Host "MV Whisk Studio dang chay tai $prefix"
if (Test-Path $ffmpegExe -PathType Leaf) {
  Write-Host "Xuat video NATIVE san sang (ffmpeg.exe tren may, nhanh gan CapCut)."
} else {
  Write-Host "CANH BAO: thieu ffmpeg-native\ffmpeg.exe - tool se xuat WASM du phong cham."
}
Write-Host "Server chay an; dong het tab/trinh duyet tool thi server tu tat sau ~45 giay; chuyen sang tab khac thi van giu ket noi."
Write-ServerLog "MV Whisk Studio server khoi dong tai $prefix (PID $PID)."
if (-not $NoBrowser) { Start-Process $prefix }
$mime = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8';
  '.wasm'='application/wasm'; '.css'='text/css'; '.json'='application/json';
  '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.webp'='image/webp';
  '.svg'='image/svg+xml'; '.ico'='image/x-icon'; '.txt'='text/plain; charset=utf-8';
  '.mp4'='video/mp4'; '.mp3'='audio/mpeg'; '.wav'='audio/wav';
  '.webmanifest'='application/manifest+json; charset=utf-8' }

while ($listener.IsListening) {
  $async = $listener.BeginGetContext($null, $null)
  while (-not $async.AsyncWaitHandle.WaitOne(500)) {
    if (Test-HeartbeatShutdown) {
      Write-ServerLog 'Khong con tab tool nao (heartbeat het han); dung job va tat server.'
      if ($script:LanState.enabled) {
        # Tat sach thi lan mo sau lai chi localhost; muon dung iPhone thi
        # bat lai va ghep noi QR/ma moi. Nang cap phan mem khong qua nhanh nay.
        $script:LanState.enabled = $false
        $script:LanState.sessions.Clear()
        Clear-LanPairing
        Save-LanState
      }
      Stop-AllNativeJobs
      Stop-ProxyTasks
      Remove-ServerPidFile
      try { $listener.Stop() } catch {}
      # Thoat han tien trinh: runspace proxy/listener async co the giu
      # PowerShell song mai sau khi vong lap ket thuc (log nang cap cho 30s).
      [Environment]::Exit(0)
    }
  }
  try { $ctx = $listener.EndGetContext($async) }
  catch { if (-not $listener.IsListening) { break } else { throw } }
  $asyncResponse = $false
  try {
    $method = $ctx.Request.HttpMethod
    $path = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath)
    $script:LastActivityAt = Get-Date
    $remoteIp = Get-RemoteIp $ctx
    $isLoopback = Test-LoopbackIp $remoteIp
    $lanSession = if ($isLoopback) { $null } else { Get-LanSession $ctx }

    # Trang/endpoint ghep noi: noi duy nhat thiet bi LAN chua ghep duoc vao.
    if ($path -eq '/pair' -and $method -eq 'GET') {
      if ($lanSession) {
        $ctx.Response.StatusCode = 302
        $ctx.Response.Headers.Add('Location','/')
        $ctx.Response.ContentLength64 = 0
      } elseif (-not $script:LanState.enabled -or -not $script:LanBound) {
        Send-PairPage $ctx 403
      } else { Send-PairPage $ctx 200 }
      continue
    }
    if ($path -eq '/api/lan/pair' -and $method -eq 'POST') {
      if ($isLoopback) { Send-Error $ctx 400 'Hay ghep noi tren iPhone cung WiFi.'; continue }
      if (-not $script:LanState.enabled -or -not $script:LanBound) {
        Send-Error $ctx 403 'iPhone cung WiFi dang tat tren PC.'; continue
      }
      if (-not (Test-OriginAllowed $ctx $port)) {
        Send-Error $ctx 403 'origin khong hop le'; continue
      }
      $now = Get-Date
      $attempts = @()
      if ($script:PairAttempts.ContainsKey($remoteIp)) {
        $attempts = @($script:PairAttempts[$remoteIp] |
          Where-Object { ($now - $_).TotalMinutes -lt 10 })
      }
      if ($attempts.Count -ge 5) {
        Send-Error $ctx 429 'Thu sai qua nhieu lan. Cho 10 phut hoac tao ma moi tren PC.'
        continue
      }
      $body = Read-BodyBytes $ctx 4096
      $payload = $null
      try { $payload = [Text.Encoding]::UTF8.GetString($body) | ConvertFrom-Json } catch {}
      $givenToken = if ($payload) { [string]$payload.token } else { '' }
      $givenCode = if ($payload) { ([string]$payload.code) -replace '\D','' } else { '' }
      $exp = [DateTime]::MinValue
      $notExpired = [DateTime]::TryParse(
        [string]$script:LanState.pairExpiresUtc, [ref]$exp) -and
        $exp.ToUniversalTime() -gt [DateTime]::UtcNow
      $okPair = $false
      if ($notExpired -and $givenToken -and $script:LanState.pairHash -and
          (Get-Sha256Hex $givenToken) -eq [string]$script:LanState.pairHash) {
        $okPair = $true
      }
      if ($notExpired -and $givenCode.Length -eq 6 -and $script:LanState.codeHash -and
          (Get-Sha256Hex $givenCode) -eq [string]$script:LanState.codeHash) {
        $okPair = $true
      }
      if (-not $okPair) {
        $attempts += $now
        $script:PairAttempts[$remoteIp] = $attempts
        Send-Error $ctx 401 'Ma ghep noi sai hoac da het han. Tao ma moi tren PC roi thu lai.'
        continue
      }
      $sessionToken = New-RandomHex 32
      [void]$script:LanState.sessions.Add(@{
        hash = Get-Sha256Hex $sessionToken
        createdUtc = [DateTime]::UtcNow.ToString('o')
        expiresUtc = [DateTime]::UtcNow.AddDays(30).ToString('o')
        ip = $remoteIp })
      Clear-LanPairing
      Save-LanState
      $ctx.Response.Headers.Add('Set-Cookie',
        "mvs_lan=$sessionToken; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000")
      Write-ServerLog "Da ghep noi mot thiet bi LAN ($remoteIp)."
      Send-Json $ctx 200 @{ ok = $true; redirect = '/' }
      continue
    }

    # Cong bao mat LAN: chua ghep thi khong vao app/API/native/update.
    if (-not $isLoopback) {
      $publicAsset = ($path -eq '/manifest.webmanifest' -or
        $path -eq '/icons/apple-touch-icon.png' -or
        $path -eq '/icons/icon-192.png' -or $path -eq '/icons/icon-512.png')
      if (-not $script:LanState.enabled -or -not $script:LanBound) {
        if ($publicAsset) { Send-Error $ctx 403 'iPhone cung WiFi dang tat.' }
        else { Send-PairPage $ctx 403 }
        continue
      }
      if (-not $lanSession -and -not $publicAsset) {
        if ($method -eq 'GET' -and ($path -eq '/' -or $path -eq '/index.html')) {
          Send-PairPage $ctx 401
        } else {
          Send-Error $ctx 401 'Chua ghep noi. Hay quet QR hoac nhap ma 6 so tren PC.'
        }
        continue
      }
      if ($lanSession -and ($path.StartsWith('/api/update/') -or
          ($path.StartsWith('/api/lan/') -and $path -ne '/api/lan/status'))) {
        Send-Error $ctx 403 'Phien iPhone khong duoc nang cap phan mem hay doi cai dat server. Hay lam tren PC.'
        continue
      }
    }

    # Dieu khien LAN chi tu PC loopback + token native.
    if ($path.StartsWith('/api/lan/')) {
      if (-not (Test-OriginAllowed $ctx $port)) {
        Send-Error $ctx 403 'origin khong hop le'; continue
      }
      if ($path -eq '/api/lan/status' -and $method -eq 'GET') {
        if ($isLoopback) {
          if ($ctx.Request.Headers['X-MVS-Token'] -ne $token) {
            Send-Error $ctx 403 'token khong hop le'; continue
          }
          Send-Json $ctx 200 (Get-LanStatusObject $port $true)
        } else {
          Send-Json $ctx 200 (Get-LanStatusObject $port $false)
        }
        continue
      }
      if (-not $isLoopback -or $ctx.Request.Headers['X-MVS-Token'] -ne $token) {
        Send-Error $ctx 403 'Chi dieu khien iPhone cung WiFi tren PC.'; continue
      }
      if ($path -eq '/api/lan/enable' -and $method -eq 'POST') {
        $script:LanIp = Get-PrimaryLanIp
        if (-not $script:LanIp) {
          Send-Error $ctx 409 'Khong tim thay dia chi IPv4 mang nha (192.168/10/172.16-31). Kiem tra PC da noi WiFi/Ethernet chua.'
          continue
        }
        $wasBound = [bool]$script:LanBound
        $script:LanState.enabled = $true
        $script:LanBindError = ''
        $script:LanState.lastBindError = ''
        New-LanPairing
        Try-AddLanFirewallRule $port
        Save-LanState
        if ($wasBound) {
          Send-Json $ctx 200 (Get-LanStatusObject $port $true)
        } else {
          Restart-ServerProcess $port
          Send-Json $ctx 200 @{ ok = $true; restarting = $true;
            ip = [string]$script:LanIp; port = 8765 }
          $script:ShutdownAfterResponse = $true
        }
        continue
      }
      if ($path -eq '/api/lan/disable' -and $method -eq 'POST') {
        $wasBound = [bool]$script:LanBound
        $script:LanState.enabled = $false
        $script:LanBindError = ''
        $script:LanState.lastBindError = ''
        $script:LanState.sessions.Clear()
        Clear-LanPairing
        Save-LanState
        if ($wasBound) {
          Restart-ServerProcess $port
          Send-Json $ctx 200 @{ ok = $true; restarting = $true }
          $script:ShutdownAfterResponse = $true
        } else {
          Send-Json $ctx 200 (Get-LanStatusObject $port $true)
        }
        continue
      }
      if ($path -eq '/api/lan/rotate' -and $method -eq 'POST') {
        if (-not $script:LanState.enabled) {
          Send-Error $ctx 409 'iPhone cung WiFi dang tat.'; continue
        }
        New-LanPairing
        Send-Json $ctx 200 (Get-LanStatusObject $port $true)
        continue
      }
      if ($path -eq '/api/lan/revoke' -and $method -eq 'POST') {
        $script:LanState.sessions.Clear()
        if ($script:LanState.enabled) { New-LanPairing } else { Save-LanState }
        Send-Json $ctx 200 (Get-LanStatusObject $port $true)
        continue
      }
      if ($path -eq '/api/lan/grant' -and $method -eq 'POST') {
        try {
          Start-LanGrant $port
          Send-Json $ctx 200 @{ ok = $true;
            message = 'Da mo hop thoai cap quyen Windows (UAC). Bam Yes, doi vai giay roi bam Thu lai trong muc iPhone cung WiFi.' }
        } catch {
          Send-Error $ctx 500 ('Khong mo duoc hop thoai cap quyen: ' + $_.Exception.Message)
        }
        continue
      }
      Send-Error $ctx 404 'endpoint LAN khong hop le'; continue
    }

    # Proxy API local cho iPhone: chi dung dich co dinh 127.0.0.1:18610/v1,
    # khong nhan host/port tu client (chong SSRF), khong luu/log API key.
    if ($path.StartsWith('/api-proxy/')) {
      if (-not (Test-OriginAllowed $ctx $port)) {
        Send-Error $ctx 403 'origin khong hop le'; continue
      }
      if (-not (Test-ApiProxyPath $path)) {
        Send-Error $ctx 400 'Duong dan API proxy khong hop le. Chi cho phep /api-proxy/v1/...'
        continue
      }
      $auth = [string]$ctx.Request.Headers['Authorization']
      if ($auth -notmatch '^Bearer\s+\S+') {
        Send-Error $ctx 401 'Thieu API key. Nhap API key trong Login API tren iPhone.'
        continue
      }
      $suffix = $path.Substring('/api-proxy'.Length)
      $query = ''
      $rawUrl = [string]$ctx.Request.RawUrl
      $qIndex = $rawUrl.IndexOf('?')
      if ($qIndex -ge 0) { $query = $rawUrl.Substring($qIndex) }
      $target = 'http://127.0.0.1:18610' + $suffix + $query
      Start-ApiProxyAsync $ctx $target
      $asyncResponse = $true
      continue
    }


    # Proxy nghien cuu thi truong (LAM PHIM Tab 1): chi loopback tren PC,
    # chi GET toi danh sach host/path co dinh (chong SSRF). YouTube API key
    # di qua header X-YT-Key, server gan vao URL dich, khong luu/khong log key.
    if ($path -eq '/api/research/proxy' -and $method -eq 'GET') {
      if (-not $isLoopback) {
        Send-Error $ctx 403 'Nghien cuu thi truong chi dung tren PC (bao ve YouTube API key/quota).'
        continue
      }
      if (-not (Test-OriginAllowed $ctx $port)) {
        Send-Error $ctx 403 'origin khong hop le'; continue
      }
      $targetRaw = [string]$ctx.Request.QueryString['u']
      $targetUri = $null
      try { $targetUri = [Uri]$targetRaw } catch {}
      $allowed = $false
      if ($targetUri -and $targetUri.Scheme -eq 'https') {
        $h = $targetUri.Host.ToLowerInvariant(); $pp = $targetUri.AbsolutePath
        if ($h -eq 'www.googleapis.com' -and $pp -match '^/youtube/v3/[A-Za-z]+$') { $allowed = $true }
        elseif ($h -eq 'suggestqueries.google.com' -and $pp -eq '/complete/search') { $allowed = $true }
        elseif ($h -eq 'www.youtube.com' -and $pp -eq '/feeds/videos.xml') { $allowed = $true }
        elseif ($h -eq 'trends.google.com' -and $pp -match '^/trends/api/(explore|widgetdata/[A-Za-z]+)$') { $allowed = $true }
      }
      if (-not $allowed) {
        Send-Error $ctx 400 'Dia chi nghien cuu khong nam trong danh sach cho phep.'
        continue
      }
      $target = $targetRaw
      if ($targetUri.Host -eq 'www.googleapis.com') {
        $ytKey = [string]$ctx.Request.Headers['X-YT-Key']
        if ($ytKey -notmatch '^[A-Za-z0-9_-]{10,120}$') {
          Send-Error $ctx 401 'Thieu YouTube Data API key. Nhap key trong LÀM PHIM Tab 1 > Cai dat.'
          continue
        }
        $sep = if ($target.Contains('?')) { '&' } else { '?' }
        $target = $target + $sep + 'key=' + [Uri]::EscapeDataString($ytKey)
      }
      try {
        $resp = Invoke-WebRequest -Uri $target -Method GET -UseBasicParsing -TimeoutSec 25 `
          -Headers @{ 'User-Agent' = 'MV-Whisk-Studio-Research/1.2'; 'Accept' = 'application/json,text/plain,*/*' }
        $bytes = $resp.RawContentStream.ToArray()
        $ctype = [string]$resp.Headers['Content-Type']
        if (-not $ctype) { $ctype = 'application/json; charset=utf-8' }
        Send-Bytes $ctx ([int]$resp.StatusCode) $ctype $bytes
      } catch {
        $status = 502; $bodyText = ''
        try {
          if ($_.Exception.Response) {
            $status = [int]$_.Exception.Response.StatusCode
            $stream = $_.Exception.Response.GetResponseStream()
            if ($stream) {
              $reader = New-Object System.IO.StreamReader($stream)
              $bodyText = $reader.ReadToEnd(); $reader.Dispose()
            }
          }
        } catch {}
        if ($bodyText) {
          Send-Bytes $ctx $status 'application/json; charset=utf-8' ([Text.Encoding]::UTF8.GetBytes($bodyText))
        } else {
          Send-Error $ctx $status 'Khong ket noi duoc dich vu nghien cuu (YouTube/Google). Kiem tra mang roi thu lai.'
        }
      }
      continue
    }

    if ($path -eq '/api/heartbeat/close' -and $method -eq 'POST') {
      if (-not (Test-OriginAllowed $ctx $port)) {
        Send-Error $ctx 403 'origin khong hop le'; continue
      }
      $body = Read-BodyBytes $ctx 4096
      $payload = $null
      try { $payload = [Text.Encoding]::UTF8.GetString($body) | ConvertFrom-Json } catch {}
      $bodyToken = if ($payload) { [string]$payload.token } else { '' }
      if ($ctx.Request.Headers['X-MVS-Token'] -ne $token -and $bodyToken -ne $token) {
        Send-Error $ctx 403 'token khong hop le'; continue
      }
      $clientId = if ($payload) { [string]$payload.clientId } else { '' }
      $reason = if ($payload) { [string]$payload.reason } else { 'close' }
      if ($clientId -match '^[A-Za-z0-9_-]{1,80}$') {
        $script:HeartbeatClients.Remove($clientId)
      }
      if ($reason -eq 'frozen') {
        # Tab bi dong bang/tiet kiem bo nho: khong phai dong, giu server song.
        $script:HeartbeatClosingAt = $null
      } elseif (@($script:HeartbeatClients.Values |
          Where-Object { ((Get-Date) - $_).TotalSeconds -le 180 }).Count -eq 0) {
        $script:HeartbeatClosingAt = Get-Date
      }
      Send-Json $ctx 200 @{ ok = $true }; continue
    }

    if ($path -eq '/api/heartbeat' -and $method -eq 'POST') {
      if (-not (Test-OriginAllowed $ctx $port)) {
        Send-Error $ctx 403 'origin khong hop le'; continue
      }
      if ($ctx.Request.Headers['X-MVS-Token'] -ne $token) {
        Send-Error $ctx 403 'token khong hop le'; continue
      }
      $body = Read-BodyBytes $ctx 4096
      $payload = [Text.Encoding]::UTF8.GetString($body) | ConvertFrom-Json
      $clientId = [string]$payload.clientId
      if ($clientId -notmatch '^[A-Za-z0-9_-]{1,80}$') {
        Send-Error $ctx 400 'clientId khong hop le'; continue
      }
      $script:HeartbeatClients[$clientId] = Get-Date
      $script:EverHeartbeat = $true
      $script:HeartbeatClosingAt = $null
      # Don client cu de bang heartbeat khong phinh theo moi lan reload.
      foreach ($key in @($script:HeartbeatClients.Keys)) {
        if (((Get-Date) - $script:HeartbeatClients[$key]).TotalSeconds -gt 3600) {
          $script:HeartbeatClients.Remove($key)
        }
      }
      Send-Json $ctx 200 @{ ok = $true }; continue
    }

    if ($path.StartsWith('/api/update/')) {
      if (-not (Test-OriginAllowed $ctx $port)) {
        Send-Error $ctx 403 'origin khong hop le'; continue
      }
      if ($path -eq '/api/update/version' -and $method -eq 'GET') {
        $vinfo = Get-AppVersionInfo
        Send-Json $ctx 200 @{ ok = $true; version = [string]$vinfo.version;
          repositoryConfigured = ([string]$vinfo.repository -ne 'OWNER/mv-whisk-studio') }
        continue
      }
      if ($path -eq '/api/update/status' -and $method -eq 'GET') {
        # Khong token: server khoi dong lai sinh token moi, trang cu van
        # phai doc duoc trang thai/loi. Chi loopback (LAN bi chan o tren),
        # noi dung khong chua token/API key.
        if (-not $isLoopback) { Send-Error $ctx 403 'Chi xem trang thai nang cap tren PC.'; continue }
        Send-Json $ctx 200 (Get-UpdateStatusObject)
        continue
      }
      if ($ctx.Request.Headers['X-MVS-Token'] -ne $token) {
        Send-Error $ctx 403 'token khong hop le'; continue
      }
      if ($path -eq '/api/update/check' -and $method -eq 'GET') {
        try { Send-Json $ctx 200 (Get-UpdateCheck) }
        catch { Send-Error $ctx 502 ([string]$_.Exception.Message) }
        continue
      }
      if ($path -eq '/api/update/apply' -and $method -eq 'POST') {
        try {
          # Kiem tra lai phia server, khong nhan URL/repo/tag tu trinh duyet.
          $check = Get-UpdateCheck
          if (-not $check.updateAvailable) {
            Send-Error $ctx 409 'Da la phien ban moi nhat, khong can nang cap.'; continue
          }
          $updaterSrc = Join-Path $root 'updater.ps1'
          if (-not (Test-Path $updaterSrc -PathType Leaf)) {
            Send-Error $ctx 500 'Thieu updater.ps1 trong thu muc cai dat.'; continue
          }
          $tmpDir = Join-Path ([IO.Path]::GetTempPath()) ('mvs-update-' + [guid]::NewGuid().ToString('N'))
          New-Item -ItemType Directory -Path $tmpDir | Out-Null
          $updaterTmp = Join-Path $tmpDir 'updater.ps1'
          Copy-Item $updaterSrc $updaterTmp -Force
          $argList = @('-NoProfile','-ExecutionPolicy','Bypass','-File', $updaterTmp,
            '-AppRoot', $root, '-Repository', [string]$check.repository,
            '-Tag', [string]$check.tag, '-ExpectedVersion', [string]$check.latest,
            '-ServerPid', [string]$PID, '-Port', [string]$port)
          Write-UpdateStatus 'downloading' ([string]$check.current) `
            ([string]$check.latest) 'Dang tai goi cap nhat tu GitHub Releases...'
          Start-Process -FilePath 'powershell.exe' -ArgumentList (Join-Args $argList) `
            -WorkingDirectory $tmpDir -WindowStyle Hidden | Out-Null
          Send-Json $ctx 200 @{ ok = $true; latest = [string]$check.latest;
            message = 'Dang nang cap, server se khoi dong lai.' }
          $script:ShutdownAfterResponse = $true
          continue
        } catch {
          Send-Error $ctx 502 ([string]$_.Exception.Message); continue
        }
      }
      Send-Error $ctx 404 'endpoint nang cap khong hop le'; continue
    }

    if ($path.StartsWith('/api/native/')) {
      if (-not (Test-OriginAllowed $ctx $port)) {
        Send-Error $ctx 403 'origin khong hop le'; continue
      }
      if ($ctx.Request.Headers['X-MVS-Token'] -ne $token) {
        Send-Error $ctx 403 'token khong hop le'; continue
      }
      if ($path -eq '/api/native/info' -and $method -eq 'GET') {
        Send-Json $ctx 200 (Get-EncoderInfo); continue
      }
      if ($path -eq '/api/native/jobs' -and $method -eq 'POST') {
        $jobId = [guid]::NewGuid().ToString('N').Substring(0,16)
        $dir = Get-JobDir $jobId
        New-Item -ItemType Directory -Path $dir | Out-Null
        $script:Jobs[$jobId] = @{ Dir = $dir; Proc = $null; State = 'idle';
          ExitCode = $null; Error = ''; Step = 0; LogFile = ''; OutputName = '' }
        $script:JobOwners[$jobId] = if ($isLoopback) { 'loopback' }
          else { [string]$lanSession.hash }
        Send-Json $ctx 200 @{ ok = $true; jobId = $jobId }; continue
      }
      $m = [regex]::Match($path, '^/api/native/jobs/([a-f0-9]{16})(/.*)?$')
      if (-not $m.Success) { Send-Error $ctx 404 'job khong hop le'; continue }
      $jobId = $m.Groups[1].Value
      $rest = $m.Groups[2].Value
      $job = $script:Jobs[$jobId]
      if (-not $job) {
        # Server khoi dong lai: thu muc job con do thi nhan lai de tiep tuc
        $dir = Get-JobDir $jobId
        if ($dir -and (Test-Path $dir -PathType Container)) {
          $job = @{ Dir = $dir; Proc = $null; State = 'idle';
            ExitCode = $null; Error = ''; Step = 0; LogFile = ''; OutputName = '' }
          $script:Jobs[$jobId] = $job
        } else { Send-Error $ctx 404 'khong thay job'; continue }
      }
      if (-not $isLoopback) {
        $owner = [string]$script:JobOwners[$jobId]
        if (-not $owner -or $owner -ne [string]$lanSession.hash) {
          Send-Error $ctx 403 'Job xuat nay khong thuoc phien iPhone hien tai.'
          continue
        }
      }
      if ($rest -eq '/status' -and $method -eq 'GET') {
        Send-Json $ctx 200 (Get-JobStatus $job); continue
      }
      if ($rest -eq '/cancel' -and $method -eq 'POST') {
        Stop-JobProcess $job
        $job.State = 'cancelled'
        Send-Json $ctx 200 @{ ok = $true }; continue
      }
      if (($rest -eq '' -or $null -eq $rest) -and $method -eq 'DELETE') {
        Stop-JobProcess $job
        $script:Jobs.Remove($jobId)
        $script:JobOwners.Remove($jobId)
        $full = [IO.Path]::GetFullPath($job.Dir)
        if ($full.StartsWith([IO.Path]::GetFullPath($jobsRoot))) {
          Remove-Item $full -Recurse -Force -ErrorAction SilentlyContinue
        }
        Send-Json $ctx 200 @{ ok = $true }; continue
      }
      if ($rest -eq '/run' -and $method -eq 'POST') {
        if ($job.Proc -and $job.State -eq 'running' -and -not $job.Proc.HasExited) {
          Send-Error $ctx 409 'job dang chay mot doan khac'; continue
        }
        if (-not (Test-Path $ffmpegExe -PathType Leaf)) {
          Send-Error $ctx 500 'thieu Main\ffmpeg-native\ffmpeg.exe'; continue
        }
        $body = Read-BodyBytes $ctx 1048576
        $payload = [Text.Encoding]::UTF8.GetString($body) | ConvertFrom-Json
        $argsArr = @($payload.args | ForEach-Object { [string]$_ } |
          Where-Object { $_ -ne '-y' -and $_ -ne '-n' -and $_ -ne '-nostdin' })
        $err = Test-FfmpegArgs $argsArr $job.Dir
        if ($err) { Send-Error $ctx 400 $err; continue }
        $job.Step++
        $logFile = Join-Path $job.Dir ("step-" + $job.Step + ".log")
        # Lop chac chan phia server: luon -nostdin -y (ghi de file doan do/
        # checkpoint/HW fallback cung ten), validate output trong job o tren.
        $fullArgs = @('-hide_banner','-nostdin','-y','-stats_period','0.5') + $argsArr
        $job.LogFile = $logFile
        $job.OutputName = [string]$argsArr[$argsArr.Count - 1]
        $job.ExitCode = $null; $job.Error = ''
        $job.Proc = Start-Process -FilePath $ffmpegExe `
          -ArgumentList (Join-Args $fullArgs) -WorkingDirectory $job.Dir `
          -NoNewWindow -PassThru `
          -RedirectStandardError $logFile -RedirectStandardOutput ($logFile + '.out')
        $job.State = 'running'
        Send-Json $ctx 200 @{ ok = $true; step = $job.Step }; continue
      }
      $fm = [regex]::Match($rest, '^/files/(.+)$')
      if ($fm.Success) {
        $name = [Uri]::UnescapeDataString($fm.Groups[1].Value)
        if (-not (Test-SafeName $name)) { Send-Error $ctx 400 'ten file khong hop le'; continue }
        $file = Join-Path $job.Dir $name
        if ($method -eq 'PUT') {
          $limit = 2GB
          $existing = 0
          Get-ChildItem $job.Dir -File -ErrorAction SilentlyContinue |
            ForEach-Object { $existing += $_.Length }
          if ($existing -gt 16GB) { Send-Error $ctx 413 'job qua lon (16GB)'; continue }
          $tmp = $file + '.uploading'
          $fs = [IO.File]::Create($tmp)
          $total = 0; $tooBig = $false
          try {
            $buf = New-Object byte[] 262144
            while (($n = $ctx.Request.InputStream.Read($buf, 0, $buf.Length)) -gt 0) {
              $total += $n
              if ($total -gt $limit) { $tooBig = $true; break }
              $fs.Write($buf, 0, $n)
            }
          } finally { $fs.Dispose() }
          if ($tooBig) {
            Remove-Item $tmp -Force -ErrorAction SilentlyContinue
            Send-Error $ctx 413 'file qua lon (toi da 2GB/file)'; continue
          }
          if ($name -match '^filter_[A-Za-z0-9_-]+\.txt$') {
            if ($total -gt 4MB) {
              Remove-Item $tmp -Force -ErrorAction SilentlyContinue
              Send-Error $ctx 413 'file filter script qua lon (toi da 4MB)'; continue
            }
          } elseif ($name -match '\.txt$') {
            $badList = $false
            foreach ($line in [IO.File]::ReadAllLines($tmp)) {
              $t = $line.Trim()
              if ($t -eq '') { continue }
              if ($t -notmatch "^file '([A-Za-z0-9][A-Za-z0-9._-]*)'$") { $badList = $true; break }
            }
            if ($badList) {
              Remove-Item $tmp -Force -ErrorAction SilentlyContinue
              Send-Error $ctx 400 'file danh sach noi chi duoc chua ten file trong job'; continue
            }
          }
          Move-Item $tmp $file -Force
          Send-Json $ctx 200 @{ ok = $true; name = $name; bytes = $total }; continue
        }
        if ($method -eq 'GET') {
          if (-not (Test-Path $file -PathType Leaf)) {
            Send-Error $ctx 404 'khong thay file trong job'; continue
          }
          $ext = [IO.Path]::GetExtension($file).ToLower()
          $ctx.Response.StatusCode = 200
          $ctx.Response.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
          $ctx.Response.Headers.Add('Cache-Control','no-cache')
          $fs = [IO.File]::OpenRead($file)
          try {
            $ctx.Response.ContentLength64 = $fs.Length
            $fs.CopyTo($ctx.Response.OutputStream)
          } finally { $fs.Dispose() }
          continue
        }
        if ($method -eq 'DELETE') {
          Remove-Item $file -Force -ErrorAction SilentlyContinue
          Send-Json $ctx 200 @{ ok = $true }; continue
        }
      }
      Send-Error $ctx 404 'endpoint khong hop le'; continue
    }

    # Manifest/icon ao: ban nang cap tu v1.0.5 khong co file icons/manifest
    # (updater cu chan) nhung iPhone van co icon/man hinh chinh day du.
    if ($method -eq 'GET' -and $path -eq '/manifest.webmanifest') {
      $manifestFile = Join-Path $root 'manifest.webmanifest'
      if (Test-Path $manifestFile -PathType Leaf) {
        Send-Bytes $ctx 200 'application/manifest+json; charset=utf-8' `
          ([IO.File]::ReadAllBytes($manifestFile))
      } else {
        Send-Bytes $ctx 200 'application/manifest+json; charset=utf-8' `
          (Get-VirtualManifestBytes)
      }
      continue
    }
    if ($method -eq 'GET' -and $path -match '^/icons/(apple-touch-icon|icon-192|icon-512)\.png$') {
      $iconName = $Matches[1]
      $iconFile = Join-Path $root ('icons\' + $iconName + '.png')
      if (Test-Path $iconFile -PathType Leaf) {
        Send-Bytes $ctx 200 'image/png' ([IO.File]::ReadAllBytes($iconFile))
      } else {
        $iconSize = if ($iconName -eq 'icon-512') { 512 }
          elseif ($iconName -eq 'icon-192') { 192 } else { 180 }
        Send-Bytes $ctx 200 'image/png' (Get-VirtualIconBytes $iconSize)
      }
      continue
    }

    # Static files (tool)
    if ($path -eq '/') { $path = '/index.html' }
    $file = Join-Path $root ($path.TrimStart('/') -replace '/', '\')
    $full = [IO.Path]::GetFullPath($file)
    if (-not $full.StartsWith([IO.Path]::GetFullPath($root))) { throw 'bad path' }
    # Khong phuc vu thu muc job/ffmpeg-native qua static
    if ($full.StartsWith([IO.Path]::GetFullPath($jobsRoot)) -or
        $full.StartsWith([IO.Path]::GetFullPath((Join-Path $root 'backups'))) -or
        $full -eq [IO.Path]::GetFullPath((Join-Path $root 'updater.ps1')) -or
        $full -eq [IO.Path]::GetFullPath((Join-Path $root 'update.log')) -or
        $full -eq [IO.Path]::GetFullPath((Join-Path $root 'update-status.json')) -or
        $full -eq [IO.Path]::GetFullPath((Join-Path $root 'server.log')) -or
        $full -eq [IO.Path]::GetFullPath((Join-Path $root 'server.ps1')) -or
        $full.StartsWith([IO.Path]::GetFullPath((Join-Path $root '.mvs-data'))) -or
        $full.StartsWith([IO.Path]::GetFullPath((Join-Path $root 'ffmpeg-native')))) {
      Send-Error $ctx 404 'Not found'; continue
    }
    if (Test-Path $full -PathType Leaf) {
      $ext = [IO.Path]::GetExtension($full).ToLower()
      if ($ext -eq '.html') {
        $html = [IO.File]::ReadAllText($full, [Text.Encoding]::UTF8)
        $vinfo = Get-AppVersionInfo
        $safeVersion = ([string]$vinfo.version) -replace '[^0-9.]',''
        $lanFlag = if ($isLoopback) { 'false' } else { 'true' }
        $boot = "window.__MVS_NATIVE__={token:'$token',version:'$safeVersion',lanClient:$lanFlag};"
        if ($html.Contains('/*__MVS_NATIVE_BOOT__*/')) {
          $html = $html.Replace('/*__MVS_NATIVE_BOOT__*/', $boot)
        }
        Send-Bytes $ctx 200 'text/html; charset=utf-8' ([Text.Encoding]::UTF8.GetBytes($html))
      } else {
        $bytes = [IO.File]::ReadAllBytes($full)
        $ct = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
        Send-Bytes $ctx 200 $ct $bytes
      }
    } else {
      Send-Error $ctx 404 'Not found'
    }
  } catch {
    try { Send-Error $ctx 500 ([string]$_.Exception.Message) } catch {}
  } finally {
    $script:LastActivityAt = Get-Date
    if (-not $asyncResponse) {
      try { $ctx.Response.OutputStream.Close() } catch {}
    }
    # PHAI nam trong finally: handler LAN enable/disable va update apply
    # dung `continue` sau khi gui phan hoi; dat shutdown sau khoi try thi
    # continue nhay qua, server cu khong tat, server moi bind trung prefix
    # localhost:8765 conflict vo han (log that v1.1.1 tren may lee).
    if ($script:ShutdownAfterResponse) {
      Write-ServerLog 'Dang tat server de nang cap/khoi dong lai MV Whisk Studio...'
      Stop-AllNativeJobs
      Stop-ProxyTasks
      Remove-ServerPidFile
      try { $listener.Stop() } catch {}
      try { $listener.Close() } catch {}
      # Graceful shutdown cho updater/LAN restart: thoat han tien trinh
      # ngay sau phan hoi, giai phong prefix cho server moi bind lai 8765.
      [Environment]::Exit(0)
    }
  }
}
