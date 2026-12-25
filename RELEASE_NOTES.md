# MV Whisk Studio v1.1.3 — menu trái chia 4 nhóm

Menu trái được thiết kế lại gọn và rõ vị trí đang làm việc:

- **QUẢN LÝ:** Login API, Login GPMlogin (kèm chọn Dùng API / Dùng GPM).
- **TẠO MV:** Tab 1 Thumbnail YouTube, Tab 2 Tạo MV từ Lời/SRT,
  Tab 3 Trình biên tập video.
- **AFFILIATE:** Tab 4 Workflow node.
- **LÀM PHIM:** nhóm mới dành cho các tab tạo phim trong tương lai; hiện có
  mục mờ **Sắp có · Tab tạo phim** (chưa bấm được, chưa phải tính năng thật).

Mỗi nhóm là một khung bo góc viền mảnh. Nhóm chứa mục đang mở sẽ sáng viền
gradient cyan → cam, tiêu đề và biểu tượng nhóm sáng rõ; tab đang chọn nổi
gradient cam → cyan chữ đậm. Nhóm không active dịu xuống để mắt bám đúng chỗ.
Thu gọn menu vẫn thấy biểu tượng nhóm/tab và trạng thái sáng; trên điện thoại
menu ngăn kéo giữ vùng chạm tối thiểu 44px. Cuối menu vẫn giữ Cài đặt,
iPhone cùng WiFi, phiên bản + Kiểm tra nâng cấp và trạng thái API/GPM/model.

Bản này chỉ đổi cách phân nhóm/hiển thị menu, không đổi hành vi chuyển tab,
không sửa iPhone LAN, Workflow, xuất video hay dữ liệu dự án. Gói cập nhật chỉ
chứa file trình nâng cấp cũ cho phép.

**Cách dùng:** mở tool, bấm **⬆ Kiểm tra nâng cấp → Nâng cấp ngay** lên
v1.1.3, rồi bấm qua Login API, Tab 2 và Workflow node để xem viền nhóm sáng
theo mục đang mở và tab đang chọn nổi màu.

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
