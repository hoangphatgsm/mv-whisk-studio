# MV Whisk Studio v1.0.2

Sửa lỗi xuất Native mã hóa cảnh đạt 100% rồi thoát mã 1 lúc chốt file đoạn.

- Đoạn cảnh và đoạn hiệu ứng trung gian chuyển từ MP4 sang **MKV** (file MV cuối vẫn MP4), tránh chết lúc ghi trailer/moov của MP4 khi timestamp clip nguồn xấu. Checkpoint cũ tự hết hiệu lực nhờ hash mới, không dùng lại đoạn MP4 lỗi.
- Timestamp đoạn chuẩn hóa khóa **CFR cứng** theo số khung (`settb=AVTB,setpts=N/(FPS*TB)` ở cuối chain, kể cả bản cứu plain, ảnh tĩnh và hiệu ứng động clip), kèm `-fps_mode cfr`, `-avoid_negative_ts make_zero`, `-max_muxing_queue_size 4096`.
- Log lỗi FFmpeg hiện **dòng lỗi thật** (DTS/PTS/mux/Conversion failed/Invalid/No space...) trong 120 dòng cuối, loại thống kê libx264 (`mb P`, `coded y`, `i16/i8c`, `kb/s`) khỏi popup.
- Nâng cấp trong tool: menu trái → **⬆ Kiểm tra nâng cấp** → **Nâng cấp ngay**. Dự án, Prompt mẫu, mẫu workflow và API key giữ nguyên.
