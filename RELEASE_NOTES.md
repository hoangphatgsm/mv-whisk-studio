# MV Whisk Studio v1.0.5

Nâng chất lượng xuất mặc định sau phản hồi bản xuất mờ và hơi lag hơn xem trực tiếp trên tool.

- Mặc định xuất chuyển sang **Cân bằng chất lượng cao**: lượt chuẩn hóa cảnh superfast CRF15, lượt đốt phụ đề/hiệu ứng cuối superfast CRF17, scale Lanczos, trần bitrate 1080p nâng 10 → 16 Mbps. Cài đặt cũ đang để Nhanh do mặc định hệ thống tự migrate một lần sang Cân bằng; lee đã chủ động chọn Nhanh/Chất lượng thì tool tôn trọng lựa chọn đã lưu. Preset Nhanh ultrafast vẫn còn để xuất thử, Chất lượng là veryfast CRF13→16.
- Nguồn thấp hơn đích (ví dụ clip 720p xuất 1080p) được Lanczos + làm nét nhẹ unsharp 0.35 trước lớp phụ đề; popup/log hiện nguồn → đích và cảnh báo upscale. Nguồn bằng/cao hơn đích không sharpen thừa.
- Motion blur `tmix` của Du Ngoạn Orange-Teal mặc định **tắt** (chỉ bật khi lee tự tick, khi bật cũng nhẹ hơn), hạt phim giảm `alls` 6/3 → 2 ở Cân bằng. Grade/vignette giữ nguyên.
- File xuất khóa CFR, GOP đều 2 giây, H.264 High profile/level theo độ phân giải, yuv420p, metadata màu Rec.709 SDR, MP4 faststart để trình phát nhận đúng và phát mượt. Mã hóa phần cứng NVENC/QSV/AMF được map preset/quality cao hơn để không mờ hơn CPU cùng preset.
- Checkpoint đổi hash theo hồ sơ chất lượng: đoạn ultrafast mờ của bản cũ không bị dùng lại khi xuất Cân bằng/Chất lượng, nên lần xuất đầu sau nâng cấp sẽ mã hóa lại và lâu hơn một ít; các lần thử lại cùng preset vẫn dùng checkpoint mới.
- Nâng cấp trong tool: menu trái → **⬆ Kiểm tra nâng cấp** → **Nâng cấp ngay**. Dự án, Prompt mẫu, mẫu workflow và API key giữ nguyên.
