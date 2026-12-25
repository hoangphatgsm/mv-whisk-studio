# MV Whisk Studio v1.0.4

Sửa lỗi xuất dừng ở đoạn hiệu ứng phụ đề/lớp chèn với thông báo “arg qua dai”, làm nút xuất sáng rõ và ẩn hoàn toàn cửa sổ CMD/PowerShell.

- Filter hiệu ứng/phụ đề dài hơn giới hạn dòng lệnh Windows được ghi vào file script riêng trong thư mục job và FFmpeg 9.1 đọc bằng cú pháp `-/filter_complex` (tương tự `-/vf`, `-/filter:v`, `-/af`, `-/filter:a`). Helper chỉ cho phép đúng file `filter_*.txt` trong job, vẫn chặn đường dẫn ngoài và đọc file tùy ý qua filter. Checkpoint cảnh/đoạn đã xong giữ nguyên: bấm **Thử lại từ cảnh kẹt** để chạy tiếp đoạn đang dở, không mã hóa lại từ đầu.
- Nút **Xuất video** và **Thử lại từ cảnh kẹt** dùng nền gradient sáng, chữ đậm tương phản cao, viền/vòng focus rõ; trạng thái disabled vẫn đọc được thay vì tối ẩn trên popup.
- Mở tool bằng shortcut không còn hiện cửa sổ CMD/PowerShell: server chạy ẩn, `Mo-Tool.bat` cũ cũng tự mở bản ẩn rồi thoát ngay. Đóng hết tab/trình duyệt của tool thì server tự dừng job và tắt toàn bộ sau khoảng 15 giây, không chạy ngầm; reload/nâng cấp không bị tắt nhầm, còn một tab mở thì tool vẫn sống. Muốn dùng lại bấm shortcut **MV Whisk Studio**.
- Nâng cấp trong tool: menu trái → **⬆ Kiểm tra nâng cấp** → **Nâng cấp ngay**. Dự án, Prompt mẫu, mẫu workflow, API key và checkpoint xuất giữ nguyên.
