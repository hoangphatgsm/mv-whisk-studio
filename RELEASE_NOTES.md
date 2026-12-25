# MV Whisk Studio v1.1.1 — sửa khẩn nâng cấp, bỏ qua v1.1.0

**Đừng thử lại v1.1.0.** Bản v1.1.0 không nâng cấp trực tiếp được từ v1.0.5/v1.0.6: gói cập nhật chứa `icons/` và `manifest.webmanifest`, trong khi trình nâng cấp của bản cũ chỉ cho phép danh sách file cố định nên chặn gói với lỗi “file ngoài danh sách cho phép: icons/apple-touch-icon.png”, rồi quay về bản cũ và trang chờ mãi. Dự án/cài đặt không mất.

**v1.1.1 sửa tương thích ngược tuyệt đối** — đang ở v1.0.5 cứ bấm **⬆ Kiểm tra nâng cấp → Nâng cấp ngay** là lên thẳng v1.1.1, bỏ qua v1.1.0, vẫn có đầy đủ tính năng iPhone cùng WiFi của v1.1.0:

- Gói cập nhật chỉ còn chứa đúng các file trình nâng cấp cũ cho phép (`index.html`, `server.ps1`, `updater.ps1`, `Mo-Tool.bat`, `version.json`, `lib/` gồm QR local, `ffmpeg/` JS dự phòng, license FFmpeg). Script build tự kiểm tra danh sách này và dừng phát hành nếu có file lạ, để lỗi này không lặp lại ở bất kỳ bản sau nào, kể cả khi bỏ qua nhiều phiên bản.
- Icon iPhone (apple-touch 180, 192, 512) và `manifest.webmanifest` do server tự phục vụ khi thư mục cài chưa có file thật, nên sau nâng cấp thẳng từ v1.0.5 vẫn Thêm vào Màn hình chính và quét QR ghép nối bình thường. Cài mới bằng Setup.exe vẫn có file icon/manifest đầy đủ.
- Màn hình nâng cấp báo lỗi thật ngay: trình nâng cấp ghi trạng thái tải/kiểm tra SHA256/sao lưu/thay file/khởi động lại/thành công/lỗi, trang hỏi trạng thái liên tục. Lỗi thì dừng quay, hiện nguyên nhân + nút **Đóng** / **↻ Thử lại nâng cấp** + đường dẫn `update.log`, không bắt chờ đủ 3 phút nữa. (Riêng lần nâng lên v1.1.1 này trang cũ v1.0.5 chưa có logic báo lỗi mới, nhưng gói đã tương thích nên sẽ qua; lần nâng cấp này vẫn chờ khoảng 30 giây ở khâu tắt server cũ vì trình nâng cấp cũ, tổng khoảng dưới 1 phút.)
- Tắt server khi nâng cấp/khởi động lại nhanh trong vài giây: server dừng job xuất + proxy rồi thoát hẳn tiến trình, trình nâng cấp chỉ chờ tối đa 8 giây thay vì 30 giây rồi buộc dừng như mọi lần trước. Đóng hết tab vẫn tự tắt sau khoảng 15 giây như cũ, không tắt nhầm khi còn tab mở.

Sau nâng cấp: menu trái có **📱 iPhone cùng WiFi** → Bật → iPhone cùng WiFi nhà quét QR → nhập API key trên iPhone → Safari Chia sẻ → Thêm vào Màn hình chính. PC phải mở tool + API local; dự án iPhone lưu riêng, chưa tự đồng bộ PC.
