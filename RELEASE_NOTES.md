# MV Whisk Studio v1.0.3

Sửa lỗi xuất Native mã hóa cảnh đạt 100%, file đoạn đã ghi và đóng xong nhưng FFmpeg vẫn trả mã 1 vì clip AI nguồn có khung lỗi decode.

- Đọc clip video nguồn và segment trung gian với `-err_detect ignore_err -fflags +discardcorrupt+genpts` để bỏ qua khung hỏng, giữ timestamp dùng được. Áp cho chuẩn hóa cảnh Tab 2/Tab 3, đoạn hiệu ứng/chunk, ghép Tab 2, Video Combine Tab 4 và xuất video thumbnail; không áp mù cho ảnh tĩnh/nhạc.
- Nếu FFmpeg trả mã khác 0 nhưng log có dòng tổng kết `[out#0/...] ... muxing overhead` và file media output đủ lớn (từ 100 KB), tool chấp nhận output hoàn chỉnh, ghi cảnh báo rõ trong nhật ký và chạy tiếp thay vì vứt cảnh/đoạn đã mã hóa xong. Thiếu dòng tổng kết hoặc file quá nhỏ vẫn coi là lỗi thật và tự cứu plain như cũ.
- Log lỗi ưu tiên dòng decode thật (`Error while decoding`, `decode_slice_header`, `concealing errors`, `Invalid data`, `corrupt`, `missing picture`...), loại dòng tổng kết muxing overhead khỏi “chi tiết lỗi”.
- Nâng cấp trong tool: menu trái → **⬆ Kiểm tra nâng cấp** → **Nâng cấp ngay**. Dự án, Prompt mẫu, mẫu workflow và API key giữ nguyên.
