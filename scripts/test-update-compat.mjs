#!/usr/bin/env node
// Harness tuong thich nguoc goi update: updater v1.0.5 chan icons/manifest
// nen v1.0.5 -> v1.1.0 loi "file ngoai danh sach cho phep". Goi update tu
// nay chi chua path allowlist cu; manifest/icon do server phuc vu ao.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8").replaceAll("\r\n", "\n");
const server = read("app/server.ps1");
const updater = read("app/updater.ps1");
const build = read("scripts/build-release.ps1");
const html = read("app/index.html");
let failed = false;
const ok = (name, cond) => {
  console.log(`${cond ? "OK" : "FAIL"}: ${name}`);
  if (!cond) failed = true;
};
const has = (name, text, needle) => ok(name, text.includes(needle));

// Ban sao chinh xac Test-AllowedEntry cua updater v1.0.5 (git show v1.0.5).
function legacyAllowed(rel) {
  const r = rel.replaceAll("\\", "/").replace(/^\/+/, "");
  if (r === "" || r.endsWith("/")) return true;
  const exact = ["index.html", "server.ps1", "updater.ps1", "Mo-Tool.bat",
    "version.json", "ffmpeg-native/LICENSE.txt", "ffmpeg-native/README-NGUON.txt"];
  if (exact.includes(r)) return true;
  if (/^lib\/[A-Za-z0-9._/-]+$/.test(r)) return true;
  if (/^ffmpeg\/[A-Za-z0-9._/-]+$/.test(r) && !/\.wasm$/.test(r)) return true;
  return false;
}
// Test am: harness phai bat dung loi that tren may lee.
ok("Validator cu chan icons/apple-touch-icon.png (loi that v1.1.0)",
  !legacyAllowed("icons/apple-touch-icon.png"));
ok("Validator cu chan icons/icon-192.png", !legacyAllowed("icons/icon-192.png"));
ok("Validator cu chan manifest.webmanifest", !legacyAllowed("manifest.webmanifest"));
ok("Validator cu cho lib/mvs-qr.js", legacyAllowed("lib/mvs-qr.js"));
ok("Validator cu chan update-status.json", !legacyAllowed("update-status.json"));

// Danh sach file goi update mo phong dung build-release: copy app, bo
// wasm/exe, bo icons + manifest + file trang thai/log.
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(relative(join(root, "app"), full).replaceAll("\\", "/"));
  }
  return out;
}
const appFiles = walk(join(root, "app"));
const updateEntries = appFiles.filter((rel) =>
  !/\.(wasm|exe)$/i.test(rel) &&
  !rel.startsWith("icons/") &&
  rel !== "manifest.webmanifest" &&
  rel !== "update-status.json" && rel !== "update.log" && rel !== "server.log" &&
  !rel.startsWith(".export-jobs/") && !rel.startsWith("backups/"));
console.log("Goi update mo phong:", updateEntries.sort().join(", "));
ok("Moi file goi update qua allowlist v1.0.5 (100%)",
  updateEntries.length > 0 && updateEntries.every(legacyAllowed));
ok("Goi update khong chua icons/", !updateEntries.some((r) => r.startsWith("icons/")));
ok("Goi update khong chua manifest", !updateEntries.includes("manifest.webmanifest"));
ok("Goi update van co lib/mvs-qr.js (QR iPhone sau nang cap)",
  updateEntries.includes("lib/mvs-qr.js"));
for (const req of ["index.html", "server.ps1", "updater.ps1", "Mo-Tool.bat", "version.json"])
  ok(`Goi update co ${req}`, updateEntries.includes(req));

// Build script phai tu gac cong, khong chi dua vao harness nay.
has("Build loai icons/manifest khoi goi update", build,
  "@('icons', 'manifest.webmanifest', 'update-status.json', 'update.log', 'server.log')");
has("Build assert allowlist cu, sai la dung phat hanh", build,
  "Goi update chua file ngoai allowlist updater cu");
has("Payload Setup.exe van chua day du app (icons/manifest)", build,
  "Copy-Tree $appDir $payloadDir");

// Updater moi mo allowlist tuong lai nhung goi van tuong thich nguoc.
has("Updater moi cho icons/*.png tuong lai", updater,
  "^icons/[A-Za-z0-9._-]+\\.png$");
has("Updater moi cho manifest.webmanifest tuong lai", updater,
  "'manifest.webmanifest',");
has("Updater ghi update-status.json nguyen tu", updater,
  "$tmp = $script:StatusFile + '.tmp-'");
for (const st of ["downloading", "verifying", "backup", "applying", "restarting", "success", "error"])
  has(`Updater trang thai ${st}`, updater, `Write-UpdateStatus '${st}'`);
ok("Status khong chua token/API key",
  !/Write-UpdateStatus[^\n]*(token|apiKey|Authorization)/i.test(updater));
has("Updater chi cho server cu 8 giay roi force", updater, "AddSeconds(8)");
ok("Updater khong con cho 30 giay", !updater.includes("AddSeconds(30)"));

// Server: manifest/icon ao + endpoint trang thai + tat nhanh.
has("Server phuc vu manifest ao khi thieu file", server, "Get-VirtualManifestBytes");
has("Server phuc vu icon ao khi thieu file", server, "Get-VirtualIconBytes $iconSize");
has("Icon ao du 180/192/512", server,
  "if ($iconName -eq 'icon-512') { 512 }");
has("Endpoint /api/update/status", server, "'/api/update/status'");
has("Status chi loopback, LAN bi chan", server,
  "Chi xem trang thai nang cap tren PC.");
has("Server ghi trang thai downloading khi apply", server,
  "Write-UpdateStatus 'downloading'");
has("Graceful shutdown thoat han tien trinh", server, "[Environment]::Exit(0)");
has("Shutdown dung job + proxy truoc khi thoat", server,
  "Stop-AllNativeJobs\n      Stop-ProxyTasks");
has("Static chan update-status.json truc tiep", server,
  "Join-Path $root 'update-status.json'");

// Client: poll trang thai, loi bao ngay co nut Dong/Thu lai.
has("Client poll /api/update/status", html, 'fetch("/api/update/status"');
has("Client bao loi nang cap ngay khi state=error", html,
  'if(st.state==="error"){fail(st.message);return}');
has("Modal loi co nut Thu lai nang cap", html, "↻ Thử lại nâng cấp");
has("Modal loi huong dan update.log", html,
  "%LOCALAPPDATA%\\\\Programs\\\\MV Whisk Studio\\\\update.log");
has("Timeout 3 phut thanh thong bao loi co nut", html,
  "Quá 3 phút chưa thấy bản mới và chưa nhận được trạng thái lỗi");

if (failed) process.exit(1);
console.log("UPDATE COMPAT HARNESS PASS");
