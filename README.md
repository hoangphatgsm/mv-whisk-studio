# MV Whisk Studio

Tool tạo Thumbnail YouTube, MV từ lời/SRT, trình biên tập video và Workflow node,
chạy trên máy Windows của bạn qua server local (`http://localhost:8765`) và API local
do bạn tự cấu hình trong tool.

> Repo chính thức: https://github.com/hoangphatgsm/mv-whisk-studio

## Menu trái theo nhóm (v1.1.3)

- **QUẢN LÝ:** Login API, Login GPMlogin.
- **TẠO MV:** Tab 1 Thumbnail YouTube, Tab 2 Tạo MV từ Lời/SRT, Tab 3 Trình biên tập video.
- **AFFILIATE:** Tab 4 Workflow node.
- **LÀM PHIM:** dành cho các tab tạo phim tương lai; hiện là mục **Sắp có · Tab tạo phim** chưa bấm được.

Nhóm chứa mục đang mở sáng viền gradient cyan → cam, tab đang chọn nổi màu sáng.
Cuối menu giữ Cài đặt, iPhone cùng WiFi, phiên bản/nâng cấp và trạng thái API/GPM.

## Cài lần đầu

1. Vào mục **Releases** của repo này, tải `MV-Whisk-Studio-Setup.exe` ở bản mới nhất.
2. Chạy file cài. Tool cài vào tài khoản Windows hiện tại
   (`%LOCALAPPDATA%\Programs\MV Whisk Studio`), **không cần quyền admin**.
3. Mở tool bằng shortcut **MV Whisk Studio** ngoài Desktop hoặc Start Menu.
   Trình duyệt tự mở `http://localhost:8765`. Server chạy ẩn hoàn toàn,
   không hiện cửa sổ CMD/PowerShell chiếm màn hình. Đóng hết tab/trình duyệt
   của tool thì server tự tắt sau khoảng 15 giây, không chạy ngầm; muốn dùng
   lại chỉ bấm shortcut. Nhật ký chẩn đoán nằm ở `server.log` trong thư mục
   cài đặt.

### Windows SmartScreen cảnh báo?

File `.exe` hiện chưa mua chứng thư ký số (code signing) nên lần đầu Windows có thể hiện
“Windows protected your PC”. Nếu bạn tải đúng từ Releases của repo này, bấm
**More info → Run anyway** để cài. Muốn hết cảnh báo hẳn cần chứng thư ký số trả phí,
sẽ cân nhắc khi phát hành rộng.

## Nâng cấp bản mới (không cài lại)

1. Mở tool bằng shortcut như thường.
2. Menu trái, dưới cùng hiện **Phiên bản vX.Y.Z** và nút **⬆ Kiểm tra nâng cấp**.
3. Có bản mới, tool hiện ghi chú thay đổi + dung lượng. Bấm **Nâng cấp ngay**.
4. Tool tự tải gói cập nhật từ GitHub Releases, kiểm tra SHA256, sao lưu bản cũ,
   thay file chương trình, khởi động lại server và tự tải lại trang.

Đang tạo ảnh/video hoặc xuất MV thì tool chặn nâng cấp, chờ tác vụ xong rồi nâng cấp.
Nâng cấp lỗi giữa chừng thì tool tự quay về bản cũ, màn hình nâng cấp hiện nguyên nhân
kèm nút thử lại; nhật ký ở `update.log` trong thư mục cài đặt. Mở file HTML trực tiếp
(`file://`) thì không tự nâng cấp được, hãy dùng bản cài Setup.exe.

> **Lưu ý v1.1.0:** bản này không nâng cấp trực tiếp được từ v1.0.5/v1.0.6 (gói chứa
> `icons/` + `manifest.webmanifest` ngoài danh sách cho phép của trình nâng cấp cũ).
> Đừng thử lại v1.1.0 — bấm Kiểm tra nâng cấp để lên thẳng **v1.1.1**, gói đã tương
> thích ngược tuyệt đối, icon/manifest iPhone do server tự phục vụ khi chưa có file thật.

## Tool không mở được / localhost:8765 báo HTTP 503 (v1.1.4)

Bấm shortcut mà trình duyệt báo `ERR_CONNECTION_REFUSED` hoặc
**“HTTP Error 503. The service is unavailable.”** ở `http://localhost:8765`
thường không phải lỗi mạng nhà. Nguyên nhân đã chẩn đoán thật: Windows
http.sys còn **Reserved URL wildcard `http://+:8765/`** sót lại (từ lần cấp
quyền cổng LAN kiểu cũ) nhưng không còn tiến trình nào phục vụ cổng đó
(`netstat` chỉ thấy `TIME_WAIT`, `netsh http show servicestate` không có
8765), nên http.sys trả 503 cho `localhost:8765` và chặn server bind lại
prefix localhost. Trạng thái iPhone cùng WiFi cũ bị `Access denied` cũng
không còn làm tool chết theo: từ v1.1.4 LAN tự tắt khi bind lỗi, localhost
vẫn mở trước, giao diện hiện cảnh báo kèm nút **Cấp quyền Windows / Thử lại**.

Từ v1.1.4, mở shortcut sẽ tự kiểm tra sức khỏe cổng 8765 (phân biệt
connection refused với HTTP 503), dọn đúng tiến trình tool treo nếu có, và
nếu phát hiện Reserved URL wildcard `http://+:8765/` thuộc đúng user
Windows hiện tại, tool hiện hộp thoại đề nghị sửa: bấm **Yes** → **Yes** ở
UAC để xóa đúng đăng ký wildcard đó rồi mở tool ở `localhost:8765`. Tool
**không tự xóa URL ACL của ứng dụng khác** (User không khớp) và không bao
giờ tạo URL ACL wildcard nữa: localhost không cần ACL, iPhone LAN chỉ cấp
ACL theo IP mạng nhà cụ thể.

Khắc phục thủ công nếu hộp thoại sửa không hiện hoặc bạn đã bấm No:

1. Mở **PowerShell bằng quyền Admin** (chuột phải → Run as administrator).
2. Kiểm tra trước khi xóa:

   ```powershell
   netstat -ano | findstr :8765
   netsh http show urlacl
   netsh http show servicestate
   ```

   Chỉ xóa khi thấy `Reserved URL : http://+:8765/` với **User** là tài
   khoản Windows của bạn (ACL do tool/nút cấp quyền tạo) và không có
   ứng dụng nào đang LISTENING ở 8765. Nếu User là ứng dụng/tài khoản
   khác, đừng xóa — hãy kiểm tra ứng dụng đó trước.
3. Xóa đúng đăng ký wildcard sót rồi mở lại shortcut **MV Whisk Studio**:

   ```powershell
   netsh http delete urlacl url=http://+:8765/
   ```

Nếu tool không mở được để bấm nâng cấp trong tool, tải
`MV-Whisk-Studio-Setup.exe` v1.1.4 từ GitHub Releases và **cài đè** lên bản
cũ: dự án trong `Documents\MV Whisk Studio\Dự Án`, workflow/Prompt mẫu/
cài đặt trong trình duyệt tại `localhost:8765` được giữ nguyên. Cách chẩn
đoán sâu hơn: mở PowerShell chạy
`& "$env:LOCALAPPDATA\Programs\MV Whisk Studio\server.ps1"` để xem lỗi
trực tiếp, hoặc đọc `server.log` trong thư mục cài đặt.

## Dùng trên iPhone cùng WiFi với PC (v1.1.2)

Mặc định server vẫn **chỉ nghe trên PC** (`localhost:8765`). Muốn dùng iPhone:

1. PC mở MV Whisk Studio và API local (`http://127.0.0.1:18610/v1`) như thường.
2. Trong tool trên PC, menu trái bấm **📱 iPhone cùng WiFi** → **Bật iPhone cùng WiFi**.
   Server khởi động lại ẩn ở cổng cố định 8765 (một server duy nhất, chờ server cũ
   tắt hẳn mới bind lại) và trang PC tự tải lại, mở lại mục này kèm mã QR + mã 6 số.
   PC cắm dây LAN, iPhone bắt WiFi cùng router vẫn dùng được.
3. Nếu Windows Defender hỏi, chọn mạng **Private** → **Allow access**. Nếu giao diện báo
   Windows chưa cho mở cổng LAN, bấm **Cấp quyền Windows**, chọn **Yes** ở hộp thoại UAC
   một lần, chờ vài giây rồi bấm **Thử lại mở cổng LAN**. Tool không tự nâng quyền âm
   thầm; lệnh `netsh` thủ công cũng hiện sẵn trong giao diện để copy.
4. iPhone nối **cùng WiFi nhà** với PC (không dùng WiFi khách/AP isolation vì các thiết bị
   bị cách ly, không thấy nhau), quét QR hoặc mở địa chỉ LAN rồi nhập mã 6 số.
   QR/mã chỉ dùng một lần, hết hạn sau 10 phút; nhập sai quá 5 lần sẽ bị khóa tạm 10 phút.
5. Trên iPhone vào **Login API**, giữ Base URL `http://127.0.0.1:18610/v1` và nhập API key
   trên iPhone. Tool tự đi qua proxy trên PC tới API local, nên API không cần bật CORS cho iPhone.
6. Safari → Chia sẻ → **Thêm vào Màn hình chính** để mở nhanh như app. Địa chỉ LAN là HTTP
   trong mạng nhà, không phải HTTPS/PWA chuẩn nên service worker có thể không chạy; biểu tượng
   vẫn mở được khi PC đang mở tool và iPhone cùng WiFi.

Tạo ảnh/video trên iPhone dùng API local trên PC; xuất video chạy FFmpeg native trên PC rồi
tải/chia sẻ file về iPhone. Dự án, workflow và API key trên iPhone lưu riêng theo địa chỉ LAN,
**chưa tự đồng bộ với PC** — dùng Xuất/Nhập JSON để chuyển dự án.

Bảo mật LAN: thiết bị chưa ghép nối chỉ thấy trang nhập mã, không thấy app/dự án/API key.
Phiên iPhone không được nâng cấp phần mềm, đổi cài đặt server hay tắt server; chỉ dùng nội dung
và job xuất của chính phiên đó. Bấm tắt **iPhone cùng WiFi** trên PC sẽ thu hồi mọi phiên iPhone
và quay về chỉ localhost. Đóng hết tab PC + iPhone thì server tự tắt sau khoảng 15 giây và LAN
tắt theo; lần sau muốn dùng lại thì bật và quét mã mới. Đừng chia sẻ QR/link ghép nối ra ngoài nhà.

## Dữ liệu của bạn ở đâu?

| Loại dữ liệu | Vị trí | Nâng cấp có đụng tới không? |
|---|---|---|
| Chương trình | `%LOCALAPPDATA%\Programs\MV Whisk Studio` | Có, chỉ thay file app |
| Dự án MV | `Documents\MV Whisk Studio\Dự Án` | Không |
| Workflow, Prompt mẫu, mẫu tự lưu, cài đặt, API key đã nhập | IndexedDB/localStorage của trình duyệt tại `http://localhost:8765` | Không (giữ nguyên địa chỉ/cổng) |
| File xuất tạm | `.export-jobs` trong thư mục app | Không |
| Sao lưu bản cũ khi nâng cấp | `backups` trong thư mục app (giữ 3 bản gần nhất) | — |

Gỡ cài đặt: Windows Settings → Apps → MV Whisk Studio → Uninstall.
Trình gỡ sẽ hỏi có giữ thư mục dự án không, mặc định **Yes = giữ nguyên**.

## Bảo mật

- Repo này **không chứa** API key, dự án, ảnh/video của người dùng. Đừng bao giờ commit
  API key, token, file `.env` hay thư mục `Dự Án` lên GitHub (đã có `.gitignore` chặn sẵn).
- Mặc định server local chỉ nghe trên `localhost`/`127.0.0.1`, mỗi lần chạy sinh token ngẫu nhiên,
  trang tool phải kèm token mới gọi được helper xuất video/nâng cấp. Chỉ khi bạn bật
  **iPhone cùng WiFi** server mới nghe thêm địa chỉ LAN; thiết bị phải ghép nối QR/mã 6 số,
  phiên iPhone bị chặn nâng cấp/đổi cài đặt server và bị thu hồi khi tắt LAN.
- Nâng cấp chỉ tải từ đúng repo ghi trong `app/version.json`, đúng tên file
  `MV-Whisk-Studio-Update.zip`, và bắt buộc khớp SHA256 công bố kèm release.
  Trình duyệt không truyền URL/repo tùy ý cho updater được.
- API key bạn nhập trong tool chỉ nằm trên máy bạn; tool gọi API local do bạn cấu hình.

## Phát hành bản mới (maintainer)

1. Sửa code trong `app/` (giao diện là `app/index.html`, server là `app/server.ps1`).
2. Tăng `version` trong `app/version.json` (ví dụ `1.0.0` → `1.0.1`).
3. Cập nhật `RELEASE_NOTES.md` (hiện trong popup nâng cấp của người dùng).
4. Commit, tạo tag trùng version và push:

   ```powershell
   git add -A
   git commit -m "v1.0.1: mo ta ngan thay doi"
   git tag v1.0.1
   git push origin main --tags
   ```

5. GitHub Actions (`.github/workflows/release.yml`) tự: kiểm tra tag khớp `version.json`,
   validate HTML/PowerShell, tải FFmpeg native chính thức từ gyan.dev + FFmpeg WASM
   từ jsDelivr (đều ghim phiên bản và verify SHA256), build
   `MV-Whisk-Studio-Setup.exe` bằng Inno Setup, đóng `MV-Whisk-Studio-Update.zip`,
   tạo file `.sha256` và đăng GitHub Release. Người dùng bấm **Kiểm tra nâng cấp** là thấy bản mới.

Build thử trên máy Windows của maintainer (cần Inno Setup 6):

```powershell
node scripts/validate.mjs
powershell -ExecutionPolicy Bypass -File scripts/build-release.ps1 -Version 1.0.1 -OutputDir dist
```

## Cấu trúc repo

```text
app/            Chương trình: index.html, server.ps1, updater.ps1, Mo-Tool.bat,
                version.json, manifest.webmanifest, icons/, lib/ (JSZip + QR local),
                ffmpeg/ (WASM dự phòng, tải lúc build),
                ffmpeg-native/ (license + nguồn; ffmpeg.exe tải lúc build)
installer/      MVWhiskStudio.iss (Inno Setup, cài per-user)
scripts/        build-release.ps1, validate.mjs, test-lan.mjs, test-update-compat.mjs
.github/        workflows validate + release
```

`ffmpeg.exe` (khoảng 106 MB) và `ffmpeg-core.wasm` không commit vào repo;
script build tải bản chính thức, ghim URL + SHA256, rồi mới đóng vào Setup.exe.
Gói update trong tool không chứa hai file nặng này nên nâng cấp thường chỉ vài MB.

## Giấy phép

Mã nguồn MV Whisk Studio: **All rights reserved** — chưa cấp phép mở.
Thành phần bên thứ ba giữ nguyên giấy phép của chúng: FFmpeg (GPL v3, xem
`app/ffmpeg-native/LICENSE.txt` và `README-NGUON.txt`), JSZip (MIT/GPLv3, ghi trong
đầu file `app/lib/jszip.min.js`), FFmpeg WASM `@ffmpeg/core`/`@ffmpeg/ffmpeg`
(theo giấy phép của dự án ffmpeg.wasm).
