# MV Whisk Studio v1.1.2 — sửa khẩn bật iPhone cùng WiFi bị conflict cổng

Bản này sửa đúng lỗi từ `server.log` thật trên máy PC cắm dây LAN (IP mạng nhà
`192.168.1.13` nhận diện đúng): bấm **Bật iPhone cùng WiFi** thì server mới
bind trùng prefix `http://localhost:8765/` với server cũ chưa tắt, log lặp
“conflicts with an existing registration” mỗi nửa giây, giao diện chờ 60 giây
rồi báo server chưa lên lại, mở lại shortcut cổng nhảy 8766/8767.

Nguyên nhân gốc: handler bật/tắt LAN (và nút nâng cấp) dùng `continue` sau khi
gửi phản hồi, nhảy qua đoạn tắt server cũ nằm sau khối xử lý — server cũ không
bao giờ tự tắt, server mới start chồng lên nên conflict.

**v1.1.2 sửa tận gốc:**

- Đoạn tắt server chuyển vào `finally`, `continue` không bỏ qua được nữa:
  bật/tắt LAN và nâng cấp đều tắt hẳn server cũ ngay sau phản hồi.
- Một server duy nhất ở cổng cố định **8765**: khóa named mutex + PID file;
  bấm shortcut nhiều lần chỉ mở lại trình duyệt. Server mới chờ PID server cũ
  thoát hẳn (tối đa 10 giây) rồi mới bind, không start chồng, không nhảy
  8766/8767 khi bật/tắt LAN hay nâng cấp. Trang cũ lỡ ở cổng dự phòng tự
  chuyển về `localhost:8765` (đúng origin dự án PC).
- Prefix LAN không trùng: chỉ `localhost:8765` + `IP-LAN:8765`, bỏ
  `127.0.0.1` trùng loopback.
- Bind LAN thất bại (Windows URL ACL/tường lửa chặn): log đúng một dòng,
  tự rollback về localhost để PC dùng tiếp, giao diện hiện lỗi thật kèm nút
  **Cấp quyền Windows** (UAC một lần, URL ACL đúng IP LAN + firewall Private)
  và **Thử lại mở cổng LAN** trong vài giây, không chờ 60 giây, không spam log.
- Gói cập nhật vẫn chỉ chứa file trình nâng cấp cũ cho phép, nâng thẳng từ
  v1.1.1 (hoặc bản cũ hơn) lên v1.1.2.

**Cách dùng:** đóng tab tool, chờ khoảng 15 giây cho server cũ tắt hẳn, mở lại
shortcut **MV Whisk Studio**, bấm **⬆ Kiểm tra nâng cấp → Nâng cấp ngay** lên
v1.1.2, rồi **📱 iPhone cùng WiFi → Bật**. Kỳ vọng mã QR
`http://192.168.1.13:8765/...` hiện trong vài giây; iPhone nối cùng router
(WiFi nhà, PC cắm dây LAN vẫn được) quét QR ghép nối. Nếu Windows hỏi quyền,
bấm **Yes** ở UAC / **Private → Allow access** một lần rồi bấm **Thử lại**.
