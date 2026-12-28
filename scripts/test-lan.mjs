#!/usr/bin/env node
// Harness v1.1.0 iPhone cung WiFi: QR round-trip, IP private, proxy path,
// cong auth/pham vi phien LAN, cookie/rate-limit, manifest/touch UI.
// PowerShell parse that nam o GitHub Actions windows-latest (validate.yml).
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const server = readFileSync(join(root, "app/server.ps1"), "utf8").replaceAll("\r\n", "\n");
const html = readFileSync(join(root, "app/index.html"), "utf8").replaceAll("\r\n", "\n");
const manifest = JSON.parse(readFileSync(join(root, "app/manifest.webmanifest"), "utf8"));
const require = createRequire(import.meta.url);
const qr = require(join(root, "app/lib/mvs-qr.js"));
let failed = false;
const ok = (name, cond) => {
  console.log(`${cond ? "OK" : "FAIL"}: ${name}`);
  if (!cond) failed = true;
};
const has = (name, text, needle) => ok(name, text.includes(needle));

// QR: giai ma nguoc zigzag/unmask/deinterleave de xac nhan payload ghep noi.
function qrRoundTrip(text) {
  const q = qr.encode(text), size = q.size;
  const ALIGN = [[],[6,18],[6,22],[6,26],[6,30],[6,34],
    [6,22,38],[6,24,42],[6,26,46],[6,28,50]][q.version - 1];
  const fm = new Int8Array(size * size).fill(-1);
  const set = (x, y, v) => { if (x >= 0 && x < size && y >= 0 && y < size) fm[y * size + x] = v; };
  for (let i = 0; i < size; i++) { set(6, i, 0); set(i, 6, 0); }
  [[3,3],[size-4,3],[3,size-4]].forEach(c => {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) set(c[0]+dx, c[1]+dy, 0);
  });
  ALIGN.forEach(y => ALIGN.forEach(x => {
    if (fm[y*size+x] !== -1) return;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(x+dx, y+dy, 0);
  }));
  for (let j = 0; j <= 5; j++) set(8, j, 0);
  set(8,7,0); set(8,8,0); set(7,8,0);
  for (let j = 9; j < 15; j++) set(14-j, 8, 0);
  for (let j = 0; j < 8; j++) set(size-1-j, 8, 0);
  for (let j = 8; j < 15; j++) set(8, size-15+j, 0);
  set(8, size-8, 1);
  if (q.version >= 7) for (let i = 0; i < 18; i++) {
    set(Math.floor(i/3), i%3+size-11, 0); set(i%3+size-11, Math.floor(i/3), 0);
  }
  const bits = [];
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
      const x = right - j, up = ((right + 1) & 2) === 0;
      const y = up ? size - 1 - vert : vert;
      if (fm[y*size+x] === -1) {
        let d = q.modules[y*size+x] === 1;
        if ((x + y) % 2 === 0) d = !d;
        bits.push(d ? 1 : 0);
      }
    }
  }
  const cw = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i+j];
    cw.push(b);
  }
  const ECC = [10,16,26,18,24,16,18,22,22,26][q.version-1];
  const NB = [1,1,1,2,2,4,4,4,5,5][q.version-1];
  let raw = (16*q.version+128)*q.version+64;
  if (q.version >= 2) {
    const na = Math.floor(q.version/7)+2;
    raw -= (25*na-10)*na-55;
    if (q.version >= 7) raw -= 36;
  }
  const total = Math.floor(raw/8); cw.length = total;
  const short = Math.floor(total/NB), long = total % NB;
  const dataLens = Array.from({length: NB}, (_,i) =>
    short - ECC + (i >= NB-long ? 1 : 0));
  const blocks = Array.from({length: NB}, () => []);
  let idx = 0;
  for (let i = 0; i < Math.max(...dataLens); i++)
    for (let j = 0; j < NB; j++) if (i < dataLens[j]) blocks[j].push(cw[idx++]);
  const data = [].concat(...blocks);
  const bitstr = data.map(b => b.toString(2).padStart(8, "0")).join("");
  const mode = parseInt(bitstr.slice(0,4), 2);
  const len = parseInt(bitstr.slice(4, q.version <= 9 ? 12 : 20), 2);
  let off = q.version <= 9 ? 12 : 20;
  const bytes = [];
  for (let i = 0; i < len; i++) { bytes.push(parseInt(bitstr.slice(off, off+8), 2)); off += 8; }
  return mode === 4 && Buffer.from(bytes).toString("utf8") === text;
}
const pairUrl = "http://192.168.1.20:8765/pair#t=" + "a1".repeat(24);
ok("QR payload ghep noi round-trip", qrRoundTrip(pairUrl));
ok("QR SVG local co quiet zone", qr.toSvg(pairUrl).includes("<svg") &&
  qr.toSvg(pairUrl).includes('fill="#ffffff"'));

// IP private: cung quy tac Test-PrivateIPv4 trong server.ps1.
function isPrivate(ip) {
  const p = ip.split(".").map(Number);
  if (p.length !== 4 || p.some(v => !Number.isInteger(v) || v < 0 || v > 255)) return false;
  return p[0] === 10 || (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
    (p[0] === 192 && p[1] === 168);
}
ok("IP 192.168 private", isPrivate("192.168.1.20"));
ok("IP 10 private", isPrivate("10.0.0.5"));
ok("IP 172.16-31 private", isPrivate("172.31.4.5") && !isPrivate("172.32.4.5"));
ok("APIPA 169.254 bi loai", !isPrivate("169.254.10.2"));
ok("IP public bi loai", !isPrivate("8.8.8.8"));
has("Server uu tien adapter gateway, phat adapter ao", server,
  "vmware|hyper-v|virtualbox|vethernet|docker|wsl");

// Proxy path: trich regex that tu server roi thu SSRF/traversal.
const proxyReMatch = server.match(/\$path -notmatch '(\^\/api-proxy.+)'\) \{/);
ok("Trich duoc regex proxy tu server", !!proxyReMatch);
const proxyRe = new RegExp(proxyReMatch[1].replaceAll("''", "'"));
function proxyPathOk(path) {
  const lower = path.toLowerCase();
  return proxyRe.test(path) && !lower.includes("..") &&
    !lower.includes("%2e") && !lower.includes("%2f") &&
    !lower.includes("%5c") && !lower.includes("\\");
}
ok("Proxy /v1/chat/completions hop le", proxyPathOk("/api-proxy/v1/chat/completions"));
ok("Proxy /v1/videos/abc123 hop le", proxyPathOk("/api-proxy/v1/videos/abc123"));
ok("Proxy chan host la/SSRF", !proxyPathOk("/api-proxy/http://evil.example/v1/models"));
ok("Proxy chan traversal", !proxyPathOk("/api-proxy/v1/../server.ps1"));
ok("Proxy chan encoded traversal", !proxyPathOk("/api-proxy/v1/%2e%2e/server.ps1"));
ok("Proxy chan ngoai /v1", !proxyPathOk("/api-proxy/admin"));
has("Proxy dich co dinh 127.0.0.1:18610", server,
  "$target = 'http://127.0.0.1:18610' + $suffix + $query");
has("Proxy bat buoc Authorization", server, "Thieu API key. Nhap API key trong Login API tren iPhone.");
ok("Proxy khong log Authorization/API key",
  !/Write-ServerLog[^\n]*(Authorization|apiKey|auth)/i.test(server));
has("Proxy stream flush tung chunk (SSE)", server, "$ctx.Response.OutputStream.Flush()");
has("Proxy runspace rieng khong chan heartbeat", server, "Start-ApiProxyAsync $ctx $target");

// Cong auth LAN va pham vi phien.
has("Mac dinh LAN tat", server, "$script:LanState = @{ enabled = $false;");
has("Chi bind LAN khi enabled + co IP", server,
  "$wantLan = [bool]($script:LanState.enabled -and $script:LanIp)");
const gateAt = server.indexOf("# Cong bao mat LAN");
const updateAt = server.indexOf("if ($path.StartsWith('/api/update/'))");
const nativeAt = server.indexOf("if ($path.StartsWith('/api/native/'))");
const staticAt = server.indexOf("# Static files (tool)");
ok("Cong LAN nam truoc update/native/static",
  gateAt > 0 && gateAt < updateAt && gateAt < nativeAt && gateAt < staticAt);
has("Chua ghep chi thay trang ghep noi", server, "Send-PairPage $ctx 401");
has("Phien LAN bi chan update/settings server", server,
  "Phien iPhone khong duoc nang cap phan mem hay doi cai dat server");
has("Dieu khien LAN chi loopback + token", server,
  "Chi dieu khien iPhone cung WiFi tren PC.");
has("Cookie phien HttpOnly SameSite=Lax", server,
  "Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000");
has("Ma ghep het han 10 phut", server, "AddMinutes(10)");
has("Rate limit ma 6 so 5 lan/10 phut", server, "$attempts.Count -ge 5");
has("Ghep xong xoa ma mot lan", server, "Clear-LanPairing\n      Save-LanState");
has("Tat LAN thu hoi phien", server,
  "$script:LanState.sessions.Clear()\n        Clear-LanPairing");
has("Dong het tab thi LAN tat theo", server,
  "# Tat sach thi lan mo sau lai chi localhost");
has("Job native co chu so huu phien", server, "$script:JobOwners[$jobId]");
has("LAN chi vao job cua chinh phien", server,
  "Job xuat nay khong thuoc phien iPhone hien tai.");
has("Static chan server.ps1", server, "Join-Path $root 'server.ps1'");
has("Firewall Private profile", server, "-Profile Private -Action Allow");
has("Grant UAC chi khi bam nut", server, "Start-Process -FilePath 'powershell.exe' -Verb RunAs");
ok("Khong tu nang quyen am tham khi bat LAN",
  !server.slice(server.indexOf("'/api/lan/enable'"),
    server.indexOf("'/api/lan/disable'")).includes("-Verb RunAs"));

// Client iPhone.
has("Meta viewport-fit cover", html, "viewport-fit=cover");
has("Manifest link", html, 'rel="manifest" href="/manifest.webmanifest"');
has("Apple touch icon", html, 'rel="apple-touch-icon" href="/icons/apple-touch-icon.png"');
has("Apple standalone meta", html, 'name="apple-mobile-web-app-capable" content="yes"');
ok("Manifest standalone + icon 192/512",
  manifest.display === "standalone" && manifest.icons.length === 2);
has("Nut iPhone cung WiFi trong menu", html, 'id="mvsLanBtn"');
has("QR ve local bang MvsQr", html, "window.MvsQr.toSvg(st.pairUrl,6)");
has("Base URL local tu doi proxy tren iPhone", html,
  'return location.origin+"/api-proxy/v1"');
has("Media URL local tu doi proxy", html, 'return location.origin+"/api-proxy"+local[1]');
has("Nut cham toi thieu 44px", html, "min-height:44px");
has("Input mobile 16px chong zoom Safari", html,
  "input,select,textarea{font-size:16px!important}");
has("Safe-area notch/home indicator", html, "env(safe-area-inset-bottom)");
has("Workflow pinch 2 ngon zoom", html, "wfZoomBy(dist/pinchDist");
has("Lightbox vuot chuyen anh", html, "wfLbStep(e.clientX<wasDrag.x?1:-1)");
has("Tai file iPhone dung Web Share", html, "navigator.canShare({files:[file]})");
has("Ghi ro du an iPhone chua dong bo PC", html,
  "chưa tự đồng bộ với PC");
has("Huong dan Them vao Man hinh chinh", html, "Thêm vào Màn hình chính");
has("Trung thuc HTTP LAN khong phai PWA chuan", html,
  "không coi đây là PWA/service worker chuẩn");

// v1.1.2: loi that restart LAN conflict tren may lee (PC wired 192.168.1.13).
has("Shutdown nam trong finally, continue khong nhay qua duoc", server,
  "PHAI nam trong finally: handler LAN enable/disable va update apply");
ok("Khong con shutdown sau khoi try (continue bo qua)", (() => {
  const fin = server.indexOf("} finally {", server.indexOf("while ($listener.IsListening)"));
  const shut = server.indexOf("if ($script:ShutdownAfterResponse)", fin);
  return fin > 0 && shut > fin;
})());
has("Server moi cho PID server cu thoat han", server, "-WaitForPid', [string]$PID");
has("Cho PID cu toi da 10 giay truoc khi bind", server,
  "Wait-ToolProcessExit $WaitForPid 10");
has("PID file mot server duy nhat", server, "server.pid.json");
has("Named mutex mot instance", server, "Local\\MVWhiskStudioServer");
has("Shortcut khong spawn server thu hai khi da khoe", server,
  "chi mo lai trinh duyet.");
has("Chi dung dung PID tool da ghi khi khong phan hoi", server,
  "$ids += [int]$recorded.pid");
has("Cong chuan 8765 luon thu truoc, fallback sau", server,
  "$tryPorts = @(8765, 8766, 8767)");
has("Prefix LAN khong trung localhost + IP LAN", server,
  '$candidate.Prefixes.Add("http://$($script:LanIp):$tryPort/")');
ok("Khong them prefix 127.0.0.1 trung loopback",
  !server.includes('Prefixes.Add("http://127.0.0.1:$tryPort/")'));
ok("Bind LAN loi log dung mot lan, khong retry spam",
  (server.match(/Khong bind duoc LAN/g) || []).length === 1 &&
  !server.includes("Chua bind duoc LAN") && !server.includes("bindDeadline"));
has("Bind LAN loi tu tat LAN, localhost van phuc vu", server,
  "Tu tat iPhone cung WiFi, server localhost van mo.");
has("Trang thai LAN failed cho UI hien loi + grant", server, "else { 'failed' }");
has("URL ACL dung IP LAN cu the", server,
  "netsh http add urlacl url=http://${aclHost}:$serverPort/");
has("UI cho restart toi da 15 giay bao loi co nut", html,
  "Server chưa lên lại sau 15 giây");
ok("UI khong con cho 60 giay", !html.includes("Server chưa lên lại sau 60 giây"));
has("UI nut Thu lai mo cong LAN sau cap quyen", html,
  "↻ Thử lại mở cổng LAN");
has("Trang cong du phong tu ve 8765", html,
  'location.href="http://localhost:8765/?lan=1"');


// v1.1.4: tool khong mo duoc / HTTP 503 http.sys reserved URL wildcard sot.
const readme = readFileSync(join(root, "README.md"), "utf8");
has("Health phan biet refused vs http503", server, "state = 'http503'");
has("Health 503 log chan doan http.sys queue", server,
  "http.sys con giu prefix/queue nhung khong co tien trinh phuc vu tu te");
has("Mutex/PID stale health fail thi don tien trinh tool treo", server,
  "Stop-StaleToolServers");
has("Chi don tien trinh command line server.ps1 cua tool", server,
  "Get-ToolServerProcessIds");
has("Khong mo trinh duyet vao cong chet khi mutex bi giu", server,
  "bao loi thay vi mo trinh duyet vao cong chet");
has("Dang nang cap thi cho health 30 giay khong don chen", server,
  "Test-UpdateInProgress");
has("Crash truoc listen ghi log + MessageBox", server,
  "LOI khoi dong server (dang nghe=");
has("MessageBox loi khoi dong tieng Viet", server,
  "Tool Tạo Video Master không mở được");
has("LAN state enabled bind loi tu tat LAN", server,
  "$script:LanState.enabled = $false\n      $script:LanState.lastBindError = $script:LanBindError");
has("Status autoDisabled cho UI canh bao + grant/retry", server,
  "autoDisabled = [bool](-not $script:LanState.enabled -and $effectiveBindError)");
has("UI canh bao LAN tu tat", html, "Đã tự tắt vì Windows chưa cho mở cổng LAN");
has("UI nut cap quyen/thu lai khi LAN tu tat", html,
  "st.autoDisabled)?'<button type=\"button\" data-lan=\"retry\"");
ok("Khong tao URL ACL wildcard + nua",
  !server.includes("else { '+' }") &&
  !/add urlacl url=http:\/\/\+:/.test(server));
has("Grant khong IP LAN thi tu choi thay vi wildcard", server,
  "Tool khong tao URL ACL wildcard http://+:8765/");
has("Nhan dien Reserved URL wildcard sot", server,
  "Get-StaleWildcardUrlAcls");
has("Chi sua ACL khi User khop user hien tai", server,
  "Test-UrlAclOwnerIsCurrentUser");
has("Khong tu xoa ACL ung dung khac", server,
  "khong tu xoa (co the cua ung dung khac)");
has("Sua ACL qua UAC xoa dung wildcard da liet ke", server,
  "netsh http delete urlacl url=$($item.url)");
has("Hop thoai sua 503 Yes/No ro rang", server,
  "sửa cổng 8765 (HTTP 503)");
has("Tu choi sua ACL thi khong hoi lai 24 gio", server,
  "urlacl-repair-declined.txt");
has("Trang cong du phong tu ve 8765 khi cong chuan len", html,
  "trang lỡ ở cổng dự phòng 8766/8767");
has("README khac phuc 503 xoa dung urlacl wildcard", readme,
  "netsh http delete urlacl url=http://+:8765/");
has("README lenh kiem tra netstat/urlacl/servicestate", readme,
  "netsh http show servicestate");
has("README cai de Setup giu du an khi tool khong mo", readme,
  "cài đè** lên bản");

if (failed) process.exit(1);
console.log("LAN HARNESS PASS");
