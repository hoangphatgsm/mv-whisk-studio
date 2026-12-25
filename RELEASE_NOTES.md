# MV Whisk Studio v1.0.1

Sửa lỗi xuất video Native dừng giữa chừng ở cảnh đầu (mã 1) và làm rõ nguyên nhân khi FFmpeg lỗi.

- Xuất Native luôn ghi đè file đoạn dở/checkpoint/HW fallback cùng tên bằng `-nostdin -y` ở cả tool và server, không kẹt hỏi overwrite.
- Khi FFmpeg lỗi, popup và Nhật ký xuất hiện 5 dòng stderr cuối đã rút gọn (bỏ banner/stats, ẩn token/đường dẫn) thay vì chỉ “mã 1”, chụp một ảnh là thấy nguyên nhân.
- Cảnh mã hóa lỗi giữa chừng tự cứu đúng cảnh đó một lần bằng bản plain: bỏ hiệu ứng động clip, zoompan, ramp/trim phức tạp; giữ scale/crop/fps/tpad/trim cơ bản, sửa timestamp bằng genpts, preset nhanh CRF+4. Đoạn hiệu ứng lỗi cũng tự cứu một lần bản degrade bỏ hạt phim/motion blur. Bản cứu cũng lỗi mới dừng, kèm chi tiết FFmpeg của lần cuối.
- Nâng cấp trong tool: menu trái → **⬆ Kiểm tra nâng cấp** → **Nâng cấp ngay**. Dự án, Prompt mẫu, mẫu workflow và API key giữ nguyên.
