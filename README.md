# MV Whisk Studio

Tool tạo Thumbnail YouTube, MV từ lời/SRT, trình biên tập video và Workflow node,
chạy trên máy Windows của bạn qua server local (`http://localhost:8765`) và API local
do bạn tự cấu hình trong tool.

> Repo chính thức: https://github.com/hoangphatgsm/mv-whisk-studio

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
Nâng cấp lỗi giữa chừng thì tool tự quay về bản cũ; nhật ký ở `update.log`
trong thư mục cài đặt. Mở file HTML trực tiếp (`file://`) thì không tự nâng cấp được,
hãy dùng bản cài Setup.exe.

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
- Server local chỉ nghe trên `localhost`/`127.0.0.1`, mỗi lần chạy sinh token ngẫu nhiên,
  trang tool phải kèm token mới gọi được helper xuất video/nâng cấp.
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
                version.json, lib/ (JSZip), ffmpeg/ (WASM dự phòng, tải lúc build),
                ffmpeg-native/ (license + nguồn; ffmpeg.exe tải lúc build)
installer/      MVWhiskStudio.iss (Inno Setup, cài per-user)
scripts/        build-release.ps1, validate.mjs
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
