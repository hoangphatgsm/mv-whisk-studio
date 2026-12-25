param([int]$PreferredPort = 8765, [switch]$NoBrowser)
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
$script:EverHeartbeat = $false
$script:ServerLogFile = Join-Path $root 'server.log'
function Write-ServerLog([string]$msg) {
  try {
    $line = '[{0}] {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $msg
    Add-Content -Path $script:ServerLogFile -Value $line -Encoding UTF8
  } catch {}
}
try { $host.UI.RawUI.WindowTitle = 'MV Whisk Studio' } catch {}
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
  $info = @{ version = '1.0.5'; repository = 'OWNER/mv-whisk-studio'; channel = 'stable' }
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
    $alive = $false
    foreach ($seen in @($script:HeartbeatClients.Values)) {
      if (($now - $seen).TotalSeconds -le 15) { $alive = $true; break }
    }
    return (-not $alive)
  }
  # Chua tab nao ket noi: an han 2 phut cho trinh duyet mo/cap nhat reload.
  return (($now - $script:ServerStartedAt).TotalSeconds -gt 120)
}
# Bam shortcut nhieu lan khong sinh them server an: neu cong uu tien da co
# MV Whisk Studio phuc vu thi chi mo lai trinh duyet toi ban dang chay.
if (-not $NoBrowser) {
  try {
    $existing = Invoke-RestMethod -Uri "http://localhost:$PreferredPort/api/update/version" -TimeoutSec 2 -Method Get
    if ($existing -and $existing.ok -and $existing.version) {
      Write-ServerLog "Server da chay o cong $PreferredPort (v$($existing.version)); chi mo lai trinh duyet."
      Start-Process "http://localhost:$PreferredPort/"
      return
    }
  } catch {}
}
$port = 8765
$listener = $null
foreach ($tryPort in @($PreferredPort, 8765, 8766, 8767) | Select-Object -Unique) {
  try {
    $listener = New-Object System.Net.HttpListener
    $listener.Prefixes.Add("http://localhost:$tryPort/")
    $listener.Prefixes.Add("http://127.0.0.1:$tryPort/")
    $listener.Start()
    $port = $tryPort
    break
  } catch {
    Write-Host "Cong $tryPort dang ban, thu cong khac..."
    $listener = $null
  }
}
if (-not $listener) { throw 'Khong mo duoc cong localhost 8765-8767' }
$prefix = "http://localhost:$port/"
Write-Host "MV Whisk Studio dang chay tai $prefix"
if (Test-Path $ffmpegExe -PathType Leaf) {
  Write-Host "Xuat video NATIVE san sang (ffmpeg.exe tren may, nhanh gan CapCut)."
} else {
  Write-Host "CANH BAO: thieu ffmpeg-native\ffmpeg.exe - tool se xuat WASM du phong cham."
}
Write-Host "Server chay an; dong het tab/trinh duyet tool thi server tu tat sau ~15 giay."
Write-ServerLog "MV Whisk Studio server khoi dong tai $prefix (PID $PID)."
if (-not $NoBrowser) { Start-Process $prefix }
$mime = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8';
  '.wasm'='application/wasm'; '.css'='text/css'; '.json'='application/json';
  '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.webp'='image/webp';
  '.svg'='image/svg+xml'; '.ico'='image/x-icon'; '.txt'='text/plain; charset=utf-8';
  '.mp4'='video/mp4'; '.mp3'='audio/mpeg'; '.wav'='audio/wav' }

while ($listener.IsListening) {
  $async = $listener.BeginGetContext($null, $null)
  while (-not $async.AsyncWaitHandle.WaitOne(500)) {
    if (Test-HeartbeatShutdown) {
      Write-ServerLog 'Khong con tab tool nao (heartbeat het han); dung job va tat server.'
      Stop-AllNativeJobs
      try { $listener.Stop() } catch {}
      return
    }
  }
  try { $ctx = $listener.EndGetContext($async) }
  catch { if (-not $listener.IsListening) { break } else { throw } }
  try {
    $method = $ctx.Request.HttpMethod
    $path = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath)


    if ($path -eq '/api/heartbeat' -and $method -eq 'POST') {
      $origin = $ctx.Request.Headers['Origin']
      if ($origin -and $origin -ne "http://localhost:$port" -and $origin -ne "http://127.0.0.1:$port") {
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
      # Don client cu de bang heartbeat khong phinh theo moi lan reload.
      foreach ($key in @($script:HeartbeatClients.Keys)) {
        if (((Get-Date) - $script:HeartbeatClients[$key]).TotalSeconds -gt 60) {
          $script:HeartbeatClients.Remove($key)
        }
      }
      Send-Json $ctx 200 @{ ok = $true }; continue
    }

    if ($path.StartsWith('/api/update/')) {
      $origin = $ctx.Request.Headers['Origin']
      if ($origin -and $origin -ne "http://localhost:$port" -and $origin -ne "http://127.0.0.1:$port") {
        Send-Error $ctx 403 'origin khong hop le'; continue
      }
      if ($path -eq '/api/update/version' -and $method -eq 'GET') {
        $vinfo = Get-AppVersionInfo
        Send-Json $ctx 200 @{ ok = $true; version = [string]$vinfo.version;
          repositoryConfigured = ([string]$vinfo.repository -ne 'OWNER/mv-whisk-studio') }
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
      $origin = $ctx.Request.Headers['Origin']
      if ($origin -and $origin -ne "http://localhost:$port" -and $origin -ne "http://127.0.0.1:$port") {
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
        $full -eq [IO.Path]::GetFullPath((Join-Path $root 'server.log')) -or
        $full.StartsWith([IO.Path]::GetFullPath((Join-Path $root 'ffmpeg-native')))) {
      Send-Error $ctx 404 'Not found'; continue
    }
    if (Test-Path $full -PathType Leaf) {
      $ext = [IO.Path]::GetExtension($full).ToLower()
      if ($ext -eq '.html') {
        $html = [IO.File]::ReadAllText($full, [Text.Encoding]::UTF8)
        $vinfo = Get-AppVersionInfo
        $safeVersion = ([string]$vinfo.version) -replace '[^0-9.]',''
        $boot = "window.__MVS_NATIVE__={token:'$token',version:'$safeVersion'};"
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
    try { $ctx.Response.OutputStream.Close() } catch {}
  }
  if ($script:ShutdownAfterResponse) {
    Write-ServerLog 'Dang tat server de nang cap MV Whisk Studio...'
    Write-Host 'Dang tat server de nang cap MV Whisk Studio...'
    try { $listener.Stop() } catch {}
    break
  }
}
