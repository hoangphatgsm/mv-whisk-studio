## v2.8.98

- Lời hát nguyên văn đúng cảnh trong prompt tạo video MV hát nhép, cấm tự bịa lời; cảnh Guitar dọn sạch lái xe/vô lăng. Sửa bước đăng Release để tải gói lên bản phát hành đã tồn tại thay vì lỗi.

## v2.8.97

- Phát hành lại nội dung v2.8.96 (lời hát nguyên văn trong prompt + dọn lái xe khỏi cảnh Guitar) do workflow Release của v2.8.96 lỗi build.

## v2.8.96

- Prompt tạo video MV hát nhép nay chứa lời bài hát nguyên văn đúng cảnh kèm mốc giây SRT (EXACT LYRIC LOCK), cấm model tự bịa/thay lời. Cảnh Guitar tự dọn sạch chỉ dẫn lái xe/vô lăng/xe mui trần còn sót từ planner Thắng Cảnh và bỏ Colour design: undefined.

## v2.8.95

- MV hát nhép (Diễn Xuất Guitar, Sân Khấu) khóa chế độ Auto thời lượng cảnh theo bài hát + .srt: tool tự cắt cảnh đúng mốc bắt đầu/kết thúc câu hát, mỗi cảnh tối đa 15 giây, intro/giang tấu/outro tách riêng chỉ đàn không hát; duration gửi tạo video theo đúng độ dài từng cảnh. MV thể hiện khác vẫn chọn giây/cảnh thoải mái như cũ.

## v2.8.94

- Khóa SRT tuyệt đối cho MV: cảnh intro/outro/giang tấu không có lời trong SRT thì nhân vật cấm hát, cấm nhép môi, môi khép kín toàn cảnh, chỉ đàn và biểu cảm; cảnh có lời chỉ hát đúng cửa sổ giây SRT, ngoài cửa sổ miệng khép. Khóa này ghi đè mọi chỉ dẫn hát chung và được chốt ở cuối prompt gửi tạo video.

## v2.8.93

- Giao diện Nhóm Tạo MV mở rộng full chiều ngang như bên Làm phim (bỏ khóa 1480px), thẻ cảnh có thêm không gian hiển thị trên màn hình rộng.

## v2.8.92

- Đưa 3 tính năng bên phim sang MV ca nhạc: **Tạo Lại Bám KC Thủ Công** cho cảnh nối tiếp (gửi prompt hiện tại nguyên văn + IMAGE 1 anhcuoi khung cuối cảnh trước + Avatar/Full, AI không sửa prompt; thể hiện Guitar vẫn kèm khóa đàn hát nhép môi SRT), **💬 Chat báo lỗi Cảnh** hiện ngoài thẻ cảnh MV, **Gửi AI rà & sửa prompt** giữ nguyên lời hát/mốc SRT, hoàn tác prompt gốc và lưu Kho tối ưu như bên phim.

## v2.8.91

- Thêm mục **Dự án MV** ở đầu bước 1 Nhóm Tạo MV giống bên Làm phim: xổ xuống thấy hết dự án MV cũ kèm số nhân vật/ảnh tham chiếu/cảnh, chọn để làm tiếp, bấm × xóa sạch dự án đang chọn (kèm video tải ngược/thoại/SFX trong IndexedDB), nút Dự án MV mới tạo dự án trống hoàn toàn. Đổi dự án tự gỡ MP3 phiên cũ, không còn kẹt ảnh tham chiếu hay kịch bản dự án cũ.

## v2.8.90

- Sửa lag/treo trang khi Phân tích & Chia phân cảnh MV: hậu kiểm chuỗi bối cảnh/góc máy/tóc/lưu IndexedDB nay nhường giao diện giữa các bước và hiện nhãn tiến trình, giảm vòng thử phân bổ góc máy/tóc từ 320 xuống 80, hết hiện hộp thoại trang không phản hồi.

## v2.8.89

- Sửa lỗi Phân tích & Chia phân cảnh MV Diễn Xuất Guitar báo `mode is not defined`. Planner chuỗi Thắng Cảnh ghi đè cảnh guitar nay ép lại đúng hành động ngồi đàn hát tại địa danh của chuỗi, chỗ ngồi đổi theo bối cảnh (mé sông, bờ biển, bãi cỏ, ghế đá…).

## v2.8.88

- MV Thể Hiện thêm **MV Diễn Xuất Guitar**: đưa all bối cảnh Thắng Cảnh/Du Ngoạn sang ghép nhân vật ngồi chơi guitar acoustic hát nhép môi đúng lời (ghế đá, bãi cỏ touch grass, mé sông, bờ biển, gốc cây, cầu gỗ, hiên nhà…), chuỗi 2-3 clip một địa danh, flycam điện ảnh mở chuỗi, khóa nhép môi tự động theo mốc SRT gốc từng cảnh để ghép MV khớp lời, nhạc dạo/giang tấu miệng khép chỉ đàn.

## v2.8.87

- Sửa lỗi nạp MP3 ở Nhóm Tạo MV: dự án biên tập còn lưu từ phiên trước không còn hijack file nhạc, nạp MP3 xong khu tính năng bên dưới mở khóa ngay.

## v2.8.86

- MV ca nhạc 1 người hát đảm nhiệm toàn bộ cảnh: dự án chỉ có đúng 1 nhân vật thì khi nhập storyboard, tool tự gán nhân vật đó cho mọi cảnh chưa rõ nhân vật (trừ cảnh môi trường), không giới hạn số cảnh theo số ảnh/nhân vật — 1 ảnh Avatar/Full dùng cho 24 hay bao nhiêu cảnh cũng được.
- Nhập storyboard nhận thêm Excel phân cảnh MV với cột "Lời bài hát (SRT)" / "Lời hát" / "Lyrics" và "Mô tả cảnh quay", "Prompt video sẵn dán", không còn báo thiếu cột Lời thoại + Prompt Tiếng Việt 1 dòng. Nhạc dạo/giang tấu/nhạc lặng tự hiểu là không thoại. Lời hát chưa có trong prompt sẽ được nối nguyên văn vào cuối prompt để model hát đúng lời và QC không chặn thiếu thoại.

## v2.8.85

- Luôn giữ prompt khóa mặc định và video 2K: mọi đường tạo video (phim/MV, Tạo video 10s, Tạo all, AI phân tích bám khung cuối, Tạo Lại Bám KC Thủ Công, Audit & Patch, workflow, thumbnail, retry rút gọn/tối giản và prompt Excel golden) đều nối khóa "2K VIDEO QUALITY LOCK" ở cuối prompt ngay trước khi gửi API, sau mọi bước rút gọn/sắp xếp nên không bị cắt khi prompt dài và không nối trùng. Khóa 2K video trung tính phong cách, không kéo mô tả người thật của ảnh thumbnail vào phim 3D Fantasy/lịch sử/hoạt hình.
- Payload tạo video mặc định gửi thêm resolution "2K". Nếu API từ chối trường resolution, tool ghi nhớ không hỗ trợ và gửi lại một lần không trường đó, khóa 2K trong prompt vẫn giữ nguyên. API vẫn có thể trả video thấp hơn 2K tùy model.

## v2.8.84

- Sửa dòng trạng thái thanh Tạo all ảnh nhân vật bị che một nửa: dòng chữ trạng thái trước đây dùng chung class thanh tiến trình toàn cục cao 12px và overflow hidden nên chữ bị cắt. Nay dòng trạng thái dùng class riêng, chiều cao tự động, line-height 1.5, padding rõ ràng, không cắt chữ, hiện đủ một dòng trạng thái tiến trình.

## v2.8.83

- 3D Fantasy siêu thực điện ảnh đổi thành anh hùng 3D CGI đẹp lý tưởng hóa như game cinematic cao cấp: mặt đẹp, da sạch mịn, hàm sắc, mày mắt anh hùng; bỏ da thô lỗ chân lông mồ hôi bụi trên Avatar và chân dung nhân vật, bụi mồ hôi chỉ nhẹ trong cảnh chiến đấu.
- Cấm nhân vật xấu, da thô, người thật bình thường, uncanny; giữ dấu ấn đầu trọc râu rậm, Avatar chỉ khuôn mặt nền trắng, Avatar và Full cùng một người.

## v2.8.82
- Sửa Avatar giữ dấu ấn mặt bắt buộc: trước đây mệnh đề "đầu trọc" bị cắt khỏi prompt Avatar khi gửi đi và khóa cũ ghi "Natural hair only" nên Avatar Lỗ Trí Thâm tạo sai thành tóc đen dày, không râu. Nay sanitize không bao giờ cắt dấu ấn mặt (đầu trọc/cạo trọc, râu, mày, mắt, mặt vuông/dài/tròn, nốt ruồi, sẹo, tóc búi/dài/ngắn/bạc) kể cả khi mệnh đề dính phụ kiện — chỉ cắt phần phụ kiện, giữ dấu ấn. Dấu ấn mặt được đặt ở ĐẦU prompt Avatar và lặp lại ở CUỐI prompt kèm negative theo dấu ấn: đầu trọc thì "completely bald shaved head, NO hair", râu rậm thì "thick full black beard mandatory, never clean-shaven", mặt nhẵn thì cấm râu. Avatar vẫn chỉ đúng khuôn mặt nền trắng, Avatar+Full cùng một người theo mã như cũ.

## v2.8.81
- Thêm phong cách phim thứ 6 "3D Fantasy siêu thực điện ảnh" ở Phong cách phim Tab 2 và Tab 3 LÀM PHIM, chọn ở tab nào tab kia tự đồng bộ y chang, lưu theo dự án, rê chuột giữ 5 giây hiện chú thích hợp phim giao đấu Tam Anh chiến Lữ Bố, Lâm Xung, Võ Tòng, kiếm hiệp hành động hoành tráng. Khóa phong cách: photorealistic cinematic fantasy blockbuster, live-action fantasy kết hợp high-end photorealistic 3D CGI, 35mm film grain, volumetric god rays, khói bụi, warm rim lighting, hoàng hôn vàng trộn mây bão tối, giáp kim loại xước mòn, da mồ hôi bụi chiến trường, tia lửa và motion blur vũ khí, ngựa giải phẫu thật bùn văng, góc thấp rộng hoành tráng cho cảnh giao đấu. Khóa tự nối tạo Avatar/Full và mọi đường tạo video (Tạo video 10s, Tạo all, AI phân tích bám khung cuối, Tạo Lại Bám KC Thủ Công, Excel nguyên văn, compiled/core, Audit & Patch), không nối trùng; Avatar vẫn chỉ khuôn mặt nền trắng và Avatar+Full cùng một người, cảnh người kể vẫn khóa miệng tuyệt đối, dân làng/đám đông vẫn đa dạng nam nữ già trẻ không nhân bản. Phân tích kịch bản thêm STEP 26 cho preset này; dán khóa chung 3D Fantasy cũng tự nhận đúng phong cách ở cả hai tab.

## v2.8.80
- Sửa đồng bộ Phong cách phim Tab 2 và Tab 3 LÀM PHIM: nguyên nhân Tab 3 không chọn được hai phong cách mới là render Tab 3 còn whitelist cũ chỉ 3 phong cách, chọn "Lịch sử triết lý cổ phong · Bi tráng lạnh" hoặc "Ấm sáng truyện tranh lịch sử" là bị reset về Cổ phong điện ảnh Trung Hoa. Nay cả hai tab đủ 5 phong cách, chọn ở Tab 2 thì Tab 3 tự đồng bộ ngay và ngược lại, lưu theo dự án, nạp Excel/mở lại dự án giữ nguyên phong cách đã chọn, khóa phong cách chung và chú thích rê chuột 5 giây đồng nhất hai tab. Dán khóa chung lịch sử triết lý hoặc gán prompt tổng cũng tự nhận đúng tông ấm sáng/bi tráng lạnh ở cả hai tab.

## v2.8.79
- Avatar nhân vật khóa cứng chỉ khuôn mặt nền trắng: mọi prompt tạo Avatar tự nối FACE-ONLY AVATAR LOCK ở cuối và bị cắt bỏ mệnh đề phụ kiện, đạo cụ, vũ khí, trang phục, vai, ngực, thân, bối cảnh trước khi gửi — Avatar chỉ đúng một khuôn mặt chính diện trên nền trắng tinh (#FFFFFF), tóc tự nhiên không cài gì, không phụ kiện, không đạo cụ, không trang phục, không vai/thân/tay, không người thứ hai. Prompt Full giữ nguyên ba góc toàn thân như cũ.
- Khi gửi ảnh nhất quán tạo Full, tạo video, Tạo all, bám khung cuối và thủ công, chú giải ghi rõ Avatar mã.jpg và Full mãF.jpg là cùng một người duy nhất (ví dụ A1.jpg là khuôn mặt của A1F.jpg), Avatar chỉ là khuôn mặt của người trong Full, không phải hai người, không nhận dạng nhầm, không trộn hai khuôn mặt. Chú giải mã nhân vật, vai trò từng ảnh tham chiếu và khóa mặt rút gọn đều ghi rõ cặp Avatar+Full cùng người theo mã.

## v2.8.78
- Dropdown Phong cách phim ở Tab 2 và Tab 3 nay là danh sách tùy chỉnh (native select không bắt được hover từng lựa chọn): rê chuột giữ 5 giây trên một phong cách — cả nút đang chọn lẫn từng lựa chọn trong danh sách — sẽ hiện chú thích gọn cạnh lựa chọn gồm mô tả ngắn, hợp thể loại nào và ví dụ đề tài, rời chuột là ẩn, bấm chọn vẫn lưu đúng giá trị phong cách theo dự án như cũ. Áp cho mọi phong cách phim có sẵn, gồm hai tông Lịch sử triết lý cổ phong: Bi tráng lạnh hợp chiến tranh bi kịch (Bạch Khởi, Hạng Vũ, Nhạc Phi), Ấm sáng truyện tranh lịch sử hợp mưu lược đời sống triết lý nhân sinh (Phạm Lãi, Gia Cát Lượng, Trương Lương).

## v2.8.77
- Khóa chặt nhân vật không mở miệng ở cảnh người kể / Chỉ Nam / Chỉ Nữ dẫn chuyện: prompt gửi tạo video tự nối NARRATOR-ONLY MOUTH LOCK ở mọi đường (Tạo video 10s, Tạo all, AI phân tích bám khung cuối, Tạo Lại Bám KC Thủ Công, prompt Excel nguyên văn, prompt compiled/core khi thử lại, Audit & Patch) — chỉ giọng người kể ngoài hình nói, mọi nhân vật chính/phụ/dân làng môi khép kín tự nhiên suốt cảnh, tuyệt đối không mở miệng, không nói, không nhép môi theo lời dẫn, không cử động hàm nói chuyện; biểu cảm bằng mắt, mày, hướng nhìn, tư thế và tay; cấm bong bóng thoại và phụ đề thoại nhân vật. Sửa tận gốc đường AUDIO FIRST và prompt thoại đơn từng ghi nhân vật khẩu hình khớp lời cho cả cảnh người kể. Cảnh thoại nhân vật thật sự (ghi rõ tên nhân vật nói) và kiểu kịch bản 2 giọng thoại vẫn nói bình thường, không nối khóa này.

## v2.8.76
- Thêm preset phong cách phim "Lịch sử triết lý cổ phong" làm lâu dài cho kênh lịch sử triết lý nhân sinh, chọn ở Phong cách phim Tab 2/Tab 3 và lưu theo từng dự án: hai tông "Bi tráng lạnh" (xám xanh, nâu đất, đỏ lửa, tuyết khói) và "Ấm sáng truyện tranh lịch sử" (nâu gỗ, vàng cát, đỏ gạch, nét viền rõ). Preset tự nối khóa minh họa AI cổ phong vào prompt tạo Avatar/Full nhân vật và mọi đường tạo video (Tạo video 10s, Tạo all, AI phân tích bám khung cuối, Tạo Lại Bám KC Thủ Công, Audit & Patch): nhân vật lớn tiền cảnh, đạo cụ kể chuyện phóng lớn, bản đồ da thuộc/lụa cổ vệt đường từ nơi đi tới nơi đến, phụ đề một lớp, nhãn nguồn sử liệu góc trái, dân làng đa dạng nam nữ già trẻ. Phân tích kịch bản thêm STEP 26: nghịch lý mở kết cục, hồi tưởng theo chương, kết bài học, một giọng kể 15-17 từ/cảnh 10 giây, bản đồ nói rõ từ đâu tới đâu bằng hành trình con người.

## v2.8.75
- Kho tối ưu tự đồng bộ toàn bộ, không cần bấm nút: tự đẩy lên GitHub ngay khi lưu cảnh đạt, khi ghi vòng đàm phán sửa lỗi mới (cảnh đang đàm phán cũng vào kho ở mục pending, chốt đạt thì chuyển thành bản chốt), khi mở tool và kiểm tra định kỳ mỗi phút khi kho có thay đổi chưa đẩy. Hàng đợi đồng bộ giữ trạng thái qua lần mở lại tool; offline/lỗi mạng tự thử lại theo giãn cách tăng dần, có mạng trở lại tự đẩy tiếp, không mất dữ liệu. Hash nội dung chống đẩy trùng khi kho không đổi. Trạng thái nhỏ gọn ngay trong ô chat báo lỗi: đã đồng bộ bao nhiêu cảnh lúc mấy giờ, đang chờ/lỗi kèm nút Thử đồng bộ ngay. Token đã lưu trên máy được dùng lại; chưa có token thì nhắc nhập một lần rõ ràng, sau đó tự đồng bộ mãi.

## v2.8.74
- Sửa lỗi Tạo all dừng rồi bấm Tiếp tục nhảy sang nhóm Tạo MV bên nhạc: hàng đợi nay gắn cứng mã dự án, loại dự án và nhóm lúc bấm Tạo all. Dự án phim dừng còn bao nhiêu cảnh thì thanh dưới ghi rõ "Còn N cảnh phim", bấm Chi tiết thấy đúng tên dự án phim và danh sách cảnh còn thiếu; bấm Tiếp tục quay đúng LÀM PHIM Tab 3 của dự án đó chạy tiếp, không chuyển sang Tạo MV từ Lời/SRT, không tạo MV nhạc. Đang Tạo all phim cũng không nhảy sang nhóm nhạc được nữa (bấm DỪNG trước), đổi/xóa dự án phim đang chạy bị chặn. Hàng đợi dừng cũ không rõ dự án/nhóm hoặc sai nhóm tự dọn khi mở tool, không đoán sang MV nhạc; hàng đợi đúng dự án được giữ qua lần mở lại tool.

## v2.8.73
- Khóa đa dạng dân làng bổ sung nam nữ và trẻ em: đám đông dân làng/chợ/bến thuyền luôn có cả nam và nữ, người già, trung niên, thanh niên; nữ khác nam rõ về tóc và trang phục. Trẻ em chỉ xuất hiện khi bối cảnh đời thường cần thiết (chợ, làng, nhận của, bến thuyền) đi cạnh người lớn, tỷ lệ trẻ em tự nhiên; không dùng trẻ em trong cảnh quân đội/chiến trận/triều đình trang nghiêm trừ kịch bản ghi rõ. Hướng dẫn phân tích kịch bản cũng nhắc chuẩn này.

## v2.8.72
- Khóa đa dạng dân làng/đám đông chuẩn điện ảnh: cảnh có dân làng, dân buôn, chợ, quân lính tự nối CROWD DIVERSITY LOCK khi gửi tạo video (Tạo video 10s, Tạo all, AI phân tích bám khung cuối, thủ công) — mỗi người khác tuổi, giới, vóc dáng, khuôn mặt, tóc/nón, màu và độ sờn trang phục, gánh đồ khác nhau (thúng, quang gánh, giỏ tre, bó củi, chum, vải, gà, cá, rau), nhịp bước lệch nhau, khoảng cách không đều, tương tác nhỏ, không nhìn camera, không nhân bản mặt/trang phục, không đi đứng rập khuôn. Prompt trong ô của Lee không bị sửa. Hướng dẫn phân tích kịch bản cũng nhắc khóa này khi viết cảnh dân làng.

## v2.8.71
- Tạo all MV tự chọn cách tạo theo loại cảnh: bối cảnh mới / Cắt độc lập / Môi trường không nối tiếp tự chọn "Tạo video 10s"; cảnh nối tiếp tự chọn "AI phân tích bám khung cuối", tuần tự cảnh trước xong trích khung cuối rồi cảnh sau bám. Log ghi rõ từng cảnh chọn cách nào. Cảnh nối tiếp thiếu khung cuối thì dừng chờ báo rõ, không fallback tạo độc lập. "Tạo Lại Bám KC Thủ Công" là Lee tự chủ động cho video chưa đạt, Tạo all không động đến.

## v2.8.70
- Nút tạo video theo loại cảnh: cảnh bối cảnh mới / Cắt độc lập / Môi trường không nối tiếp hiện "Tạo video 10s"; cảnh Nối tiếp ẩn "Tạo video 10s", chỉ hiện "AI phân tích bám khung cuối" và "Tạo Lại Bám KC Thủ Công", đỡ bấm lộn. Cảnh nối tiếp chưa có khung cuối cảnh trước hiện ghi chú chờ khung cuối.

## v2.8.69
- Thẻ cảnh phim chỉ còn 3 nút tạo video một dòng gọn: Tạo video 10s, AI phân tích bám khung cuối, Tạo Lại Bám KC Thủ Công; xóa nút Tạo lại thủ công.

## v2.8.68 — Nạp Excel không còn tạo thẻ Nguoi Ke / Dao Chu Cong

- Nguyên nhân: "Nguoi Ke" chưa nằm trong danh sách người kể (chỉ nhận "Người dẫn chuyện" có dấu) và preflight khớp tên người nói nguyên văn nên "Dao Chu Cong" bị tạo thẻ riêng thay vì map biệt danh Phạm Lãi A3.
- Nay "Nguoi Ke / Người Kể / Narrator" là người kể chuyện: không tạo thẻ, không cần Avatar/Full, nhãn cảnh ghi giọng người kể, thoại gán voice đã chọn.
- Mọi đường nạp Excel resolve biệt danh/hậu tố giai đoạn trước khi tạo thẻ: Dao Chu Cong → Phạm Lãi A3.
- Dự án đã lỡ có thẻ Nguoi Ke/Dao Chu Cong: mở Tab 2 hoặc nạp lại Excel là tự dọn — thẻ người kể xóa, thẻ biệt danh gộp vào Phạm Lãi, giữ ảnh A3 và dữ liệu cảnh.
- Tên lạ thật sự chưa có thẻ: tool tạo thẻ nhân vật phụ có badge "⚠ tự tạo từ Excel" và ghi rõ trong báo cáo nạp, không im lặng.

## v2.8.67 — Giọng chủ đạo ăn thật khi tạo video + nhãn giọng từng cảnh

- Sửa nguyên nhân chọn Giọng Tào Tháo mà không nghe giọng đã chọn: preset Tào Tháo trước đây consent=false nên bị chặn sinh thoại clone; nay Lee tự cấp file + chọn preset là đã xác nhận, không chặn nữa.
- Tạo video cảnh phim khi Voice mẫu bật: tool tự sinh + ghép thoại clone đúng giọng đã chọn trước khi tạo video, audio gốc mute khi biên tập/xuất; lỗi sinh thoại thì log rõ fallback giọng model.
- Mỗi thẻ cảnh hiện rõ giọng chủ đạo: 🎙 Giọng Tào Tháo · người kể / 🎙 Giọng Tào Tháo · A3 Đào Chu Công; cảnh không thoại ghi Không thoại. Đổi giọng/kiểu kịch bản nhãn cập nhật ngay.
- Hash thoại gồm kiểu kịch bản + giọng đã chọn: đổi giọng là sinh lại, không dùng cache giọng cũ.

# MV Whisk Studio v2.8.66

- **Biệt danh nhân vật theo giai đoạn tuổi**: thẻ nhân vật có ô **Biệt danh giai đoạn này** trong từng tab Trẻ/Trung niên/Già, sửa tay được. Excel/prompt/thoại/QC ghi biệt danh (Đào Chu Công) hoặc tên kèm giai đoạn ("Pham Lai trung niên", "Pham Lai trẻ", "Pham Lai già", có dấu hay không dấu) đều tự map đúng thẻ + đúng giai đoạn A3/A2/A1, gắn Avatar/Full đúng ô, không báo thiếu nhân vật nhất quán nữa. Gán prompt tổng tự trích biệt danh từ vai trò/cá tính/khóa giọng và gộp mục cùng người khác tên thành một thẻ; thẻ Phạm Lãi đã có sẵn tự nhận Đào Chu Công là biệt danh A3 không cần Gán lại. Chú giải mã khi gửi video ghi cả biệt danh. Tên lạ chưa rõ, tool báo rõ cách điền biệt danh vào thẻ thay vì báo thiếu chung chung.

## v2.8.65

- **Gọn thanh Tạo all + hệ Voice mẫu mới**: thanh nhân vật chỉ còn một dòng **▶ Tạo all ảnh nhân vật** + **Dừng**, tiến trình hiện ngắn gọn khi chạy. Voice mẫu thiết kế lại: **I. Chọn kiểu kịch bản** — 2 giọng song song (Nam và Nữ) / Chỉ Nam / Chỉ Nữ; **II. Chọn Giọng Mẫu** dạng xổ xuống gồm **Giọng Tào Tháo** (nhúng sẵn file 8,6 giây), Voice mẫu Nam, Voice mẫu Nữ và các giọng tải lên. Tải MP3 8-10 giây để clone giọng, lưu vĩnh viễn vào thư viện (IndexedDB + metadata), xóa được khi không thích. Tạo thoại các cảnh tự gán đúng giọng đã chọn xuyên suốt toàn phim: kiểu 2 giọng tự nhận dạng nam/nữ, kiểu Chỉ Nam/Chỉ Nữ mọi cảnh đúng một giọng.

## v2.8.64

- **Quần trong ảnh Full dài che tới chân, chỉ thấy mũi giày**: áo phủ mắt cá chân đã chuẩn cổ phong, nay khóa thêm quần trong dài tới mắt cá/gót, gấu quần chạm mu bàn chân, che kín cổ chân không lộ da chân, tất vải nếu có cũng che cổ chân, chỉ lộ mũi giày vải cổ phong dưới gấu áo. Cấm cổ chân trần, da lộ trên giày, quần ngắn, quần lửng. Giữ nguyên khóa tỷ lệ 8 đầu, áo phủ mắt cá, đai ngang rốn, khung 85%, camera 85mm.

## v2.8.63

- **Áo Full phủ tới mắt cá chân chuẩn cổ phong**: giữ nguyên toàn bộ khóa tỷ lệ cao ráo v2.8.62 (cao đúng 8 đầu, eo 1/2, đai ngang rốn, khung 85%, camera 85mm, cấm dáng lùn), chỉ đổi độ dài áo — gấu áo dài phủ tới mắt cá chân, chỉ lộ giày, đúng phong cách cổ phong Trung Quốc; vóc dáng bên trong vẫn cao 8 đầu, thân áo rủ thẳng một đường dọc dài, không phình ngang, không làm người lùn.

## v2.8.62

- **Khóa tỷ lệ ảnh Full sửa mạnh**: khóa cũ nối cuối prompt nên model xem nhẹ, ảnh vẫn lùn, áo dài tới mắt cá che hết chân, đai thắt cao làm thân trên ngắn. Nay khóa đặt ở **đầu prompt** với số đo cụ thể — cao đúng 8 đầu, đầu + búi tóc tối đa 1/8 chiều cao, vai 1/4, eo tự nhiên đúng 1/2, gối 3/4, chân từ hông tới giày dài bằng thân trên; **gấu áo tối đa tới giữa bắp chân**, lộ rõ ống quần và giày, **đai thắt ngang rốn** cấm đai cao sát ngực (màu/kiểu áo giữ nguyên); nhân vật chiếm khoảng **85% chiều cao khung**, camera xa hơn ngang tầm ngực, ống 85mm. Cấm áo dài che chân, đai cao, đầu to, thân ngắn, chân cụt, dáng lùn.

## v2.8.61

- **Khóa tỷ lệ vóc dáng chuẩn cho ảnh Full**: mọi prompt gửi tạo Full ba góc (mọi giai đoạn tuổi, Tạo all, Full suy từ Avatar, kể cả prompt Full viết sẵn) tự được nối khóa tỷ lệ cơ thể người lớn chuẩn — cao 7.5–8 đầu, đầu nhỏ đúng tỷ lệ, cổ/vai tự nhiên, eo ở khoảng giữa chiều cao, chân khoảng nửa chiều cao, hông-gối-cổ chân đúng vị trí, tay tới đùi, camera ngang tầm mắt ống 50–85mm không méo góc rộng; cấm chibi, đầu to, thân ngắn, chân ngắn, eo thấp, dáng lùn, tỷ lệ trẻ con. Ô prompt của lee không bị sửa, khóa chỉ nối khi gửi tạo.

## v2.8.60

- **Nhân vật chính luôn giữ mã A**: Gán prompt tổng nay khớp tên không dấu (thẻ cũ "Phạm Lãi" và prompt "Pham Lai" là cùng một người, cập nhật thẻ cũ giữ ảnh) và sắp lại mã theo thứ tự mục trong prompt tổng — mục 1 là A1·A2·A3, mục 2 là B... không còn bị đẩy thành L khi dự án đã có thẻ cũ.
- Thêm nút **🔤 Sắp lại mã A→** cạnh ô Prompt tổng để dự án đang lệch mã quay về A theo thứ tự thẻ.
- Nhãn dưới ảnh Avatar/Full nhỏ gọn vừa vặn, không cắt chữ, căn giữa đều ba giai đoạn; badge mã trên thẻ gọn hơn.

## v2.8.59 — Mỗi giai đoạn tuổi có bộ prompt riêng

- Thẻ nhân vật Tab 2 nay có 3 tab giai đoạn **Trẻ (x1) · Trung niên (x2) · Già (x3)**. Bấm giai đoạn nào hiện đúng bộ prompt của giai đoạn đó: **Cá tính, Prompt Avatar, Prompt Full** riêng từng giai đoạn, sửa thủ công được và lưu ngay. Tab đang chọn có viền sáng nhẹ bao quanh, panel prompt cũng viền sáng theo màu thẻ.
- Prompt tổng bấm Gán và sheet nhân vật Excel: mục tuổi 30/50/70 ghi vào đúng ô giai đoạn tương ứng, không ghi đè lẫn nhau nữa. Phạm Lãi A1/A2/A3 mỗi giai đoạn giữ nguyên prompt riêng.
- Tạo Avatar/Full giai đoạn nào dùng prompt + cá tính giai đoạn đó; giai đoạn chưa có prompt riêng thì fallback prompt giai đoạn gần nhất, không lỗi.
- Giai đoạn nhân vật chưa có vẫn hiện tab mờ ghi "chưa có", bấm vào nhập prompt là thêm giai đoạn. Thẻ cũ một bộ prompt tự coi là giai đoạn chính, không mất dữ liệu.

## v2.8.58 — Mã nhận dạng nhân vật A1/A2/A3

- Mỗi nhân vật một chữ cái cố định toàn phim theo thứ tự thẻ (A, B, C... quá Z thì AA, AB), số là giai đoạn tuổi đời: 1 trẻ 20–39, 2 trung niên 40–59, 3 già 60+. Ví dụ Phạm Lãi đủ 3 giai đoạn là A1 · A2 · A3, Câu Tiễn B1, ai chỉ già là D3. Mã hiện kế bên tên trên thẻ nhân vật; thêm/xóa nhân vật không làm mã người khác nhảy, chữ đã dùng không cấp lại.
- Tên file ảnh gọn theo mã: Avatar A1.jpg/A2.jpg/A3.jpg, Full A1F.jpg... khi tải về và khi gửi tham chiếu tạo video. Ảnh khung cuối giữ anhcuoi_Cxx.jpg, đạo cụ/bối cảnh giữ quy ước cũ. Tên file cũ Ten_Avatar.jpg/Ten_Full.jpg vẫn nhận diện đúng.
- Prompt cảnh viết gọn bằng mã (A2 bước vào, B đứng dậy) được tool nhận đúng nhân vật + giai đoạn; khi gửi tạo video tool tự chèn dòng chú giải mã ngắn. Prompt cũ ghi tên đầy đủ vẫn chạy như trước.

## v2.8.57 — Tạo all tự nhận dạng giai đoạn tuổi

- Bấm **Tạo all ảnh nhân vật** nay tự nhận dạng từng nhân vật có giai đoạn nào thì tạo giai đoạn đó: đủ 3 tạo cả trẻ/trung niên/già, có 2 tạo 2, có 1 tạo 1. Ai không có giai đoạn trẻ thì bỏ qua trẻ, sang trung niên; trung cũng không có thì già. Không còn phải tick "Kèm trung niên + tuổi già".
- Giai đoạn được nhận diện từ prompt tổng bấm Gán và sheet nhân vật Excel (cờ `ageStages` lưu trên thẻ), hoặc từ ảnh Avatar/Full đã có. Thẻ cũ chưa có cờ thì suy từ ảnh sẵn có, không xác định được thì tạo trẻ như cũ để tương thích.
- Nút Tạo Avatar + Full còn thiếu cũng tính theo đúng giai đoạn của từng nhân vật.

## v2.8.56 — Nhân vật nhất quán thêm giai đoạn trung niên

- Thẻ nhân vật phim nay có 3 giai đoạn tuổi: **Trẻ 20–39** (mốc 30), **Trung niên 40–59** (mốc 50), **Già 60+** (mốc 70). Thêm ô Avatar trung niên + Full trung niên cạnh trẻ/già, ô tuổi trung niên chỉnh được, slot tham chiếu ④ Trung niên (slot già thành ⑤).
- Tạo Avatar/Full trung niên dùng Avatar trẻ làm tham chiếu identity, khóa AGE LOCK trung niên: tóc mai bạc, râu muối tiêu nếu nhân vật nam có râu, không già trắng tóc.
- Kịch bản ghi tuổi 40–59 hoặc "trung niên/middle" sẽ tự gắn ảnh trung niên vào cảnh; chưa có ảnh trung niên thì fallback mặt trẻ/già gần nhất. Dự án cũ không phá: ảnh trẻ/già đã có giữ nguyên.
- Tạo all ảnh nhân vật: tick "Kèm trung niên + tuổi già" sẽ tạo đủ 3 giai đoạn.

## v2.8.55

- Thêm nút ☁ Đồng bộ Kho cho Đệ Lee trong ô Chat báo lỗi: đẩy toàn bộ Kho Lưu Trữ Quá Trình Edit Các Cảnh Để Tối Ưu (MD + JSON) lên repo GitHub để Đệ Lee tự đọc và chắt lọc vào skill viết kịch bản, khỏi xuất file gửi tay. Token fine-grained chỉ repo này, dán một lần, chỉ lưu trên máy. Sau khi đã có token, mỗi lần bấm Video đạt — lưu vào Kho tối ưu, tool tự đồng bộ luôn.

## v2.8.54 — Chat báo lỗi hiện ngoài 1 log hỏi + 1 log AI trả lời

- Lee yêu cầu ô Chat báo lỗi hiện ra ngoài **1 log Lee hỏi mới nhất** và **1 log AI trả lời mới nhất** để đọc ngay không cần mở log; các tin cũ còn lại mặc định ẩn bên trong mục **Tin cũ** như cũ, bấm vào mới xem.
- Chỉ đổi cách hiển thị log trong ô Chat báo lỗi cảnh phim; toàn bộ hội thoại vẫn lưu nguyên vẹn cho Kho tối ưu, không đổi logic AI sửa prompt hay chức năng khác. Backup trước khi sửa: mv-whisk-studio-v2.8.53-2026-12-30-180934.

## v2.8.53 — Kho Lưu Trữ Quá Trình Edit Các Cảnh Để Tối Ưu

- Lee yêu cầu lưu toàn bộ quá trình đàm phán Lee ↔ AI trong ô Chat báo lỗi của từng cảnh phim: lỗi Lee báo, AI trả lời/khắc phục, prompt trước và sau mỗi vòng, cho đến khi prompt hoàn tất và video được chấp nhận thì cảnh đó coi như tối ưu thành công.
- Mỗi vòng gửi AI rà prompt nay được ghi thành một vòng đàm phán (issue, promptBefore, report, promptAfter, applied) trong chính cảnh. Khi video đạt, Lee bấm **✅ Video đạt — lưu vào Kho tối ưu** trong ô Chat báo lỗi: toàn bộ quá trình của cảnh (dự án, cảnh, thoại, tham chiếu, prompt gốc, mọi vòng đàm phán, toàn bộ hội thoại, prompt cuối, link video đạt) được đưa vào **Kho Lưu Trữ Quá Trình Edit Các Cảnh Để Tối Ưu**, lưu riêng trong IndexedDB của tool, không mất khi đổi/xóa dự án.
- Nút **📚 Xuất Kho tối ưu (MD)** và **Xuất Kho (JSON)** xuất toàn bộ kho thành file để Lee gửi Đệ Lee đọc, tìm lỗi/lỗ hổng kịch bản hay gặp và chắt lọc tinh túy các bản vá thành công đưa vào skill viết kịch bản phim. Cảnh chưa có video hoặc chưa có quá trình chat sẽ được nhắc rõ, không lưu bản rỗng. Xóa log chat chỉ xóa hiển thị log, kho đã lưu không bị đụng.
- Phân loại kỹ lưỡng khi đưa vào kho: mỗi cảnh và từng vòng đàm phán được gắn nhóm lỗi theo 14 nhóm (nhân vật/nhận diện, tay & đạo cụ, không gian/địa lý, continuity/khung cuối, camera, hành động, thoại/giọng, trang phục, phong cách/ánh sáng, âm thanh, nhịp/thời lượng, mô tả chưa rõ, thừa/mâu thuẫn, model tự bịa), kèm dấu hiệu nhận diện, lỗi do đâu/nguyên nhân, thiếu sót gì và đã khắc phục gì. File xuất MD mở đầu bằng bảng tổng hợp phân loại toàn kho xếp theo số cảnh gặp để Đệ Lee ưu tiên chắt lọc nhóm lỗi lặp lại nhiều nhất vào skill.
- Phạm vi: thêm kho + nút chốt/xuất trong ô Chat báo lỗi cảnh phim; không đổi logic AI sửa prompt, Audit & Patch, tạo video, MV/thumbnail/editor/export. Backup trước khi sửa: mv-whisk-studio-v2.8.52-2026-12-30-174453.

## v2.8.52 — Kéo mở rộng/thu nhỏ ô Prompt video phim và Chat báo lỗi

- Lee yêu cầu ô **Prompt video phim — sửa được** và ô nhập **💬 Chat báo lỗi** kéo mở rộng/thu nhỏ lại được để đọc và sửa prompt cho tiện. Trước đây hai ô này bị khóa chiều cao tối đa 96px trong tab LÀM PHIM nên kéo giãn không qua được mức đó.
- Nay hai ô kéo giãn dọc tự do từ 56px tới tối đa 75% chiều cao màn hình bằng tay kéo ở góc dưới phải của ô; thu nhỏ lại cũng bằng tay kéo đó. Phạm vi cô lập đúng hai ô này bằng CSS riêng, không đụng logic prompt, chat báo lỗi, Audit & Patch, MV/thumbnail/editor/export hay các ô nhập khác. Backup trước khi sửa: mv-whisk-studio-v2.8.51-2026-12-30-160543.

## v2.8.51 — Audit & Patch bước 3 mở rộng prompt vá tối đa 6000 ký tự

- Lee yêu cầu mở rộng giới hạn prompt vá ở Audit & Patch bước 3/4 khi tạo lại bám khung cuối từ tối đa 1500 ký tự lên **tối đa 6000 ký tự** để mô tả đầy đủ timed beats, khóa nhân vật, khóa tay/không gian, địa lý, đạo cụ, camera và trạng thái khung cuối. Bỏ yêu cầu cảnh hành động 600-1000 ký tự và mô tả 2-4 câu trong riêng bước vá này; chỉ xóa phần dư thừa thật sự hoặc mâu thuẫn với khung cuối thật.
- Kiểm tra cứng cập nhật theo: AI trả prompt vá trên 6000 ký tự thì tool bắt viết lại trong giới hạn 6000, vẫn vượt thì báo lỗi và chưa thay prompt gốc, giữ nguyên thoại và tên tham chiếu, giữ undo prompt gốc.
- Phạm vi cô lập trong hàm Audit & Patch cảnh nối tiếp phim. Giới hạn prompt phân tích kịch bản, STEP 26 và các chức năng MV/thumbnail/editor/export giữ nguyên. Backup trước khi sửa: mv-whisk-studio-v2.8.50-2026-12-30-131201.

## v2.8.50 — Chuẩn viết Grimdark Cinematic Master v9

- Lee chốt Master v9 Grimdark Cinematic EXPORT là chuẩn viết đẳng cấp chuyên nghiệp từ kịch bản đến góc máy/dàn trận. Tool đưa **CHUẨN VIẾT GRIMDARK CINEMATIC MASTER v9** vào phân tích Tab 3, Director Protocol và Audit & Patch: mỗi cảnh timed beats rõ mốc giây (nén nhịp → hành động chính → kết quả/hạ nhiệt giữ khung cuối), dàn trận trục không gian 3 lớp tiền cảnh bẩn/mờ → trung cảnh hành động nét căng → hậu cảnh kiến trúc/núi/lửa mờ, ghi rõ trái/phải/cao/thấp/sâu và đường ngắm/quỹ đạo.
- Camera bắt buộc có tên + tiêu cự + chuyển động + điểm dừng (one-take 24mm cực xa đẩy mượt vào 50mm trung cận, medium-wide 40mm tracking vòng dừng thế thắng, low-angle tilt-up khi nhảy, hero shot thấp kết), không viết máy quay chung chung. Hành động speed ramping/hitstop/recoil/vệt kiếm lưỡi liềm trắng bạc/apex hang-time/snap finishing/aftermath đúng beat, trọng lượng cơ thể/trụ hông/chân, môi trường bùn nước/ngói vỡ/tia lửa vàng trắng/tro tàn/tóc vải ướt.
- Màu nóng–lạnh xám xanh mưa bão đối lập lửa hổ phách, đỏ sẫm điểm nhấn, viền sáng ướt, giảm bão hòa hoài cổ không sặc sỡ/neon cho Dark Fantasy/Samurai; âm thanh đồng bộ từng beat whoosh theo vệt kiếm, kim loại/hitstop, sub-bass đáp đất, khoảng lặng căng, thở dốc cuối, nhạc duck dưới thoại.
- Excel chuẩn vàng nguyên văn, Audit vá ngắn không đổi thoại/tên tham chiếu, giữ undo. Kiểm chứng Master v9 8 sheets gồm Grimdark_Style_Guide nạp 27/27 nguyên văn, sheet phụ không làm lỗi import, 8 nhân vật đúng giới tính/tuổi, refs/thoại verbatim đúng; regression v2.8.49 đạt. Lee dùng Master v9 thay v8.
- Giữ nguyên Dark Fantasy Samurai, AIM LOCK, hạ tầm xa trước, camera toàn thân thon cao, Voice mẫu, refs, Tải ngược, xóa dự án, bỏ QC chặn, log, một ô Prompt, trang đứng yên/không lag, MV/thumbnail/editor/export. Backup: backup-v2.8.49-before-v2.8.50.

## v2.8.49 — Dark Fantasy Samurai grimdark hoài niệm theo video dọc lee duyệt

- Giữ nguyên tên dropdown **Samurai điện ảnh Nhật Bản hoài niệm** để tương thích dự án cũ, nhưng khóa phong cách trong Tab 2/Tab 3/phân tích/Audit & Patch cập nhật thành **Dark Fantasy Samurai tả thực grimdark điện ảnh hoài niệm**: người thật 2K sắc nét, màu dịu giảm bão hòa hoài cổ, xám xanh mưa bão đối lập lửa hổ phách, đỏ sẫm điểm nhấn, viền sáng ướt, chiều sâu 3 lớp, chất liệu bùn/mưa/máu khô/vải ướt thật, tương phản mềm, không sặc sỡ/neon/3D/CGI/anime, bối cảnh cuối Muromachi đầu Sengoku. Cổ phong/2D và khóa custom dự án cũ giữ nguyên; dán khóa Dark Fantasy Samurai tự nhận đúng phong cách Samurai.
- Nâng **FIGHT CHOREOGRAPHY LOCK**: speed ramping nén nhịp căng → đòn nhanh hitstop/recoil giật nảy → slow-motion treo đỉnh nhảy (apex hang-time) → bứt tốc snap finishing đòn kết → hạ nhiệt aftermath; vệt kiếm lưỡi liềm trắng bạc đúng quỹ đạo, tương phản khối lượng, thế thấp trụ chân/hông có trọng lượng, bùn nước/tia lửa vàng trắng/tro tàn/tóc vải ướt tương tác môi trường; camera low-medium 3/4 toàn thân 35–50mm, orbit qua vai khi combo, low-angle tilt-up khi nhảy, hero shot thấp kết; âm thanh whoosh đồng bộ vệt kiếm, kim loại tóe lửa, sub-bass đáp đất, thở dốc cuối. Giữ AIM LOCK, hạ cung/súng trước kiếm/đao, camera thon cao không méo/cắt đầu chân.
- Excel chuẩn vàng vẫn nạp/gửi nguyên văn, Audit & Patch vá ngắn không đổi thoại/tên tham chiếu, giữ undo prompt gốc. Kiểm chứng Master Bóng Kiếm Kazehara v8 nạp 27/27 nguyên văn, style Dark Fantasy nhận đúng, cảnh hành động có speed ramping/hitstop/vệt kiếm lưỡi liềm; regression v2.8.48 đạt.
- Giữ nguyên nạp Excel/intro, parser nhân vật, Voice mẫu 1 Nữ + 1 Nam, refs, Tải ngược, xóa dự án, bỏ cổng QC chặn, log, một ô Prompt, trang đứng yên/không lag, MV/thumbnail/editor/export. Backup: backup-v2.8.48-before-v2.8.49.

## v2.8.48 — FIGHT CHOREOGRAPHY LOCK: đánh đẳng cấp điện ảnh như video nữ samurai hạ quái

- Bổ sung **FIGHT CHOREOGRAPHY LOCK** theo chuẩn video dọc nữ samurai hạ quái lee đã duyệt: đánh chuyên nghiệp điện ảnh thật sự, không cứng/khựng; toàn thân cả hai phía trong khung, thế thấp vững, nhịp né–gạt–phản công–kết thúc rõ; né/trượt dưới đòn, xoay người và kiếm vẽ vòng cung, gạt đỡ tóe tia lửa đúng điểm chạm, bật nhảy/xoay người tung đòn kết khi kịch bản cho phép, đáp đất giữ thế thắng cuối khung.
- Tóc/vải bay theo quán tính, mảnh vụn/môi trường tương tác đúng vật lý, camera tracking/vòng quanh giữ đủ đầu tới chân, chỉ chậm nhẹ đúng đòn kết rồi trở lại tốc độ thật; không tự bịa kết quả/trận đấu ngoài kịch bản.
- Khóa mới đi cùng AIM LOCK, TACTICAL ORDER và CAMERA PROPORTION LOCK của v2.8.47 trong phân tích kịch bản Tab 3, Audit & Patch bước 3 và prompt tự sửa/combat lock. Audit kiểm tra/vá thiếu choreography bằng cụm ngắn, không đổi thoại, không xóa/đổi tên tham chiếu, giữ undo prompt gốc.
- Excel chuẩn vàng vẫn nạp/gửi nguyên văn, tool không tự chèn chữ vào prompt Excel. Kiểm chứng Master Bóng Kiếm Kazehara v7 nạp 27/27, các cảnh hành động 1, 2, 10, 13, 17, 18, 20, 22, 23 có choreography nâng cấp, cảnh 1 hạ cung thủ trước, cảnh 3 lộ diện medium-wide toàn thân 50mm.
- Giữ nguyên nạp Excel/intro, parser nhân vật, Voice mẫu 1 Nữ + 1 Nam, 3 phong cách phim/màu hoài niệm, refs, Tải ngược, xóa dự án, bỏ cổng QC chặn, log, một ô Prompt, trang đứng yên/không lag, MV/thumbnail/editor/export. Backup: backup-v2.8.47-before-v2.8.48.

## v2.8.47 — Khóa đạo diễn hành động: ngắm thẳng mục tiêu, hạ cung/súng trước, camera toàn thân thon cao

- Thêm standing direction mới của lee sau khi test cảnh 1 Bóng Kiếm Kazehara thấy cung thủ ngắm lệch, thứ tự hạ đối thủ chưa hợp lý và máy quay quá sát làm nhân vật lùn/méo. **AIM LOCK:** mọi đối thủ và nhân vật chính khi tấn công phải khóa mắt, hướng đầu/cơ thể, mũi kiếm/đao/giáo, đường cung–dây cung–đầu mũi tên, nòng súng và quỹ đạo shuriken/vật ném thẳng đúng tâm ngực/mục tiêu đã nêu của người đối diện; đường ngắm/quỹ đạo đọc rõ trong cùng khung, không ngắm lệch, không chĩa ra ngoài khung, không bắn/chém/ném vào khoảng không.
- **TACTICAL ORDER:** khi có cả mối đe dọa tầm xa và cận chiến, nhân vật vô hiệu hóa cung thủ/xạ thủ súng trước, rồi mới xử lý lính kiếm/đao cận chiến, trừ khi kịch bản ghi rõ thứ tự khác.
- **CAMERA PROPORTION LOCK:** cảnh hành động mặc định medium-wide toàn thân 35–50mm đặt ngang ngực/eo, máy xa vừa đủ thấy trọn đầu tới chân, dáng thon cao tự nhiên, đường thẳng đứng thẳng, chừa khoảng đầu/chân; cấm máy quá sát/góc rộng gây méo/lùn/bóp dáng, cấm cắt đầu/chân; cận mặt chỉ cho beat cảm xúc chủ đích sau khi địa lý hành động đã rõ.
- Ba khóa được đưa vào phân tích kịch bản Tab 3 (bản đầy đủ, bản gọn và Film Director Protocol), Audit & Patch bước 3 và prompt tự sửa/combat lock. Audit bước 3 kiểm tra/vá thiếu khóa ngắm, thứ tự chiến thuật và camera bằng cụm ngắn, không đổi thoại, không xóa/đổi tên tham chiếu, giữ undo prompt gốc.
- Excel chuẩn vàng vẫn nạp và gửi nguyên văn, tool không tự chèn chữ vào prompt Excel. Kiểm chứng Master Kazehara v6 nạp 27/27: cảnh 1 Kenta Mori giương cung ngắm thẳng tâm ngực Aya Hayabusa và bị hạ trước, cảnh 2 mới cận chiến Jiro Haneda, cảnh 3 lộ diện medium-wide toàn thân 50mm.
- Giữ nguyên sửa nạp Excel/intro v2.8.46, parser nhân vật, Voice mẫu 1 Nữ + 1 Nam, 3 phong cách phim/màu hoài niệm, refs anhcuoi/boicanhtruoc/anhdaocu/Avatar/Full, Tải ngược, xóa dự án, bỏ cổng QC chặn, log, một ô Prompt, trang đứng yên/không lag, MV/thumbnail/editor/export. Backup: backup-v2.8.46-before-v2.8.47.

## v2.8.46 — Sửa nạp Excel Master: không chèn intro Bùi Tịch vào phim khác, hết chặn cảnh 5

- Sửa lỗi nạp Excel Master Bóng Kiếm Kazehara 27 cảnh bị tool tự thêm 3 cảnh giới thiệu Thám tử Bùi Tịch thành 30 cảnh, báo sửa 63 chỗ rồi chặn “cảnh 5 thoại chưa rõ người nói”, không nạp được phân cảnh. Intro 3 cảnh Người dẫn chuyện (miếu hoang, chấm đỏ, đội Bùi Tịch) nay chỉ dành cho đúng dự án Thám tử Bùi Tịch: phim mới, Bóng Kiếm Kazehara, Năm Anh Em Bầu Tiên mặc định không tự thêm intro dù tập 1 hay cờ intro cũ còn bật; Bùi Tịch vẫn giữ intro mặc định tập 1 và khi lee bật.
- Nạp Excel storyboard chuẩn vàng giữ đúng số cảnh trong Excel, không tự thêm cảnh giới thiệu ngoài Excel; intro chỉ tính khi đã có sẵn trong Excel. Prompt Excel gửi nguyên văn, tool không tự gắn thêm khóa vào prompt, chỉ bổ sung metadata nội bộ và báo cáo gom gọn.
- Sửa nhận diện “Không thoại.” có dấu chấm là cảnh không thoại (trước đây bị đọc thành thoại không rõ người nói, chặn cả file). Thoại ghi rõ “Sanae Mori: …” / “Aya Hayabusa: …” nhận đúng người nói tường minh ngay cả khi thẻ nhân vật chưa gán hoặc còn thẻ cũ sai, không chặn nạp.
- Sheet Nhan_Vat_Ky_Thuat chuẩn mới đọc theo tiêu đề cột: tự tạo/cập nhật đủ thẻ từ Excel đúng giới tính/tuổi/vai trò/trang phục/anchor/khóa giọng/prompt Avatar/Full, giữ nguyên ảnh Avatar/Full đã tạo. Kazehara nạp đủ 8 nhân vật, Aya Hayabusa Nữ 24 tuổi áo kimono trắng ngà trễ vai trái giáp vai đen đỏ bên phải đúng ảnh đầu, Sanae Mori Nữ em gái 19 tuổi nấu ăn/chữa thương, refs anhcuoi/boicanhtruoc/anhdaocu/Avatar/Full và thoại nguyên văn.
- Giữ nguyên parser nhân vật v2.8.45, Voice mẫu 1 file Nữ + 1 file Nam, 3 phong cách phim/màu hoài niệm, Audit & Patch, Tải ngược, xóa dự án, bỏ cổng QC chặn, log, một ô Prompt, trang đứng yên/không lag, MV/thumbnail/editor/export. Backup: backup-v2.8.45-before-v2.8.46.

## v2.8.45 — Sửa Gán master prompt thiếu nhân vật nữ chính, sai giới tính

- Sửa parser **Gán master prompt** bỏ nhân vật có heading đánh số vai trò dài trên 90 ký tự (Bóng Kiếm Kazehara chỉ gán 4/8, thiếu nữ chính Aya Hayabusa, Renji Kaito, Kenta Mori, Genzo Kuroen). Nay heading dài hợp lý kèm hồ sơ Cá tính/Giới tính/Avatar/Full phía sau vẫn nhận đủ, dòng quy tắc/prompt mẫu/phụ kiện không bị nhận nhầm thành nhân vật; nhận cả markdown và text thuần mất dấu #.
- Sửa nhận diện giới tính: đọc được “Giới tính: Nữ/Nam” và “giới tính Nữ/Nam, … tuổi” không dấu hai chấm, cùng cụm phụ nữ/nữ samurai/nữ hiệp/cô gái/em gái và nam samurai/ninja nam/ông lão; khai báo giới tính rõ ràng thắng từ khóa phụ trong prompt. Sanae Mori em gái nấu ăn/chữa thương nay đúng **Nữ, 19 tuổi**, Aya Hayabusa đúng **Nữ, 24 tuổi**.
- Gán lại trên dự án đã có thẻ sai: cập nhật giới tính/tuổi/phe/phần/prompt/cá tính cho thẻ cũ, thêm thẻ thiếu, giữ nguyên ảnh Avatar/Full đã tạo, không nhân đôi nhân vật cùng tên.
- Giữ nguyên Voice mẫu 1 file Nữ + 1 file Nam, 3 phong cách phim/màu hoài niệm, Audit & Patch, tham chiếu, Tải ngược, xóa dự án, bỏ cổng QC, log, một ô Prompt, trang đứng yên/không lag, MV/thumbnail/editor/export. Backup: backup-v2.8.44-before-v2.8.45.

## v2.8.44 — Voice mẫu nhân vật: 1 file Nữ + 1 file Nam

- LÀM PHIM Tab 2 có khu **Voice mẫu nhân vật** gọn: đúng 1 ô Voice mẫu Nữ và 1 ô Voice mẫu Nam, kèm sẵn 2 file tổng hợp 7 giây để test ngay, thay/xóa được, nghe thử, transcript chính xác và tick xác nhận quyền dùng voice.
- Mặc định **tắt**, giữ nguyên giọng AI hiện tại. Bật lên: nhân vật nữ tự dùng file Nữ, nhân vật nam tự dùng file Nam; thẻ nhân vật có chọn tay Nữ/Nam/Không dùng khi cần.
- Tab 3 cảnh có thoại: **Tạo thoại voice mẫu** từng cảnh hoặc tạo hàng loạt cảnh còn thiếu, có trạng thái xếp hàng/đang sinh/xong/lỗi, cache theo voice+transcript+text nên sửa thoại/voice mới sinh lại.
- Audio sinh xong nghe thử/tải xuống trên thẻ cảnh, ghép vào track Thoại ghép trong Biên Tập Video căn đầu cảnh; audio gốc tự mute để tránh chồng giọng, bật lại được từng cảnh.
- Khi sinh thoại, file mẫu + transcript + text thoại gửi lên demo VoxCPM2 công khai trên Hugging Face (có thể xếp hàng lâu/ngừng). Thiếu file/transcript/consent thì tool không gửi cloud. Voice mẫu khóa độ giống giọng, khẩu hình vẫn phụ thuộc clip gốc.

## v2.8.43
- Thêm phong cách phim thứ ba **Samurai điện ảnh Nhật Bản hoài niệm** vào dropdown Phong cách phim ở LÀM PHIM Tab 2 và Tab 3, đồng bộ/lưu theo dự án; giữ nguyên **Cổ phong điện ảnh Trung Hoa** và **Hoạt hình 2D dân gian cel quốc phong**, khóa tùy chỉnh lee dán không bị ghi đè. Khóa Samurai: live-action photorealistic người thật, chuẩn điện ảnh 2K sắc nét, màu dịu giảm bão hòa hoài cổ như Năm Anh Em Bầu Tiên, tông đất/kem/đỏ sẫm/xanh rêu/indigo trầm, tương phản mềm, không sặc sỡ, không neon, không 3D/CGI/anime, bối cảnh Nhật Bản thời samurai cuối Muromachi đầu Sengoku. Dán khóa chứa tên phong cách Samurai tự chọn đúng; Avatar/Full, phân tích Tab 3 và Audit & Patch bước 3 dùng khóa này ngắn gọn, không chèn khóa Cổ phong Trung Hoa/negative chống người thật của 2D, không chèn trùng vào prompt Excel đã có phong cách. Backup: backup-v2.8.42-before-v2.8.43.

## v2.8.39
- Khôi phục một ô duy nhất Prompt video phim — sửa được cho mọi cảnh phim, ẩn hẳn Visual/Motion prompt tách đôi; dữ liệu cũ visual+motion khác nhau tự gộp bỏ trùng, tạo video dùng prompt gộp. Xóa log chat/video chỉ gỡ log tại chỗ, không render lại trang/đổi giao diện prompt. Backup: backup-v2.8.37-before-v2.8.38.

## v2.8.37
- QC prompt ngắn: thoại + người nói nhìn thẳng người nghe là đạt khẩu hình, không đòi cụm dài; động từ vung/gạt/bật lại/bay tới là quỹ đạo thật, không chặn oan vật thể biến ra. Excel Master v13 cảnh 15 thêm xích bay tới giỏ, gậy gạt bật lại, khẩu hình khớp thoại. Backup: backup-v2.8.36-before-v2.8.37.

## v2.8.36
- Sửa trang LÀM PHIM Tab 3 nhảy/cuộn lung tung: bỏ neo cảnh 30 phút và các timer/media tự kéo trang; render/log/status chỉ khôi phục đúng vị trí cuộn một lần, lee tự cuộn thì hủy khôi phục. Chỉ bấm menu nhanh mới cuộn tới mục/cảnh. Backup: backup-v2.8.35-before-v2.8.36.

## v2.8.32
- Chỉ SFX thử công thức đơn giản của lee: giữ nguyên prompt và thoại trong ngoặc kép cho khẩu miệng cử động, cuối prompt chỉ thêm đúng một câu "Chỉ khẩu miệng, tắt hết vocal âm nhân vật nói, giữ nhạc nền và tiếng động môi trường." Bỏ khối Visual lip-sync only/Audio/Negative dài của v2.8.30-31. Audio API bật cho nhạc nền/tiếng động, speech/voice/dialogue/narration=false. Backup: backup-v2.8.31-before-v2.8.32.

## v2.8.30
- Chỉ SFX theo câu lệnh lee cung cấp: bật lại audio AI cho SFX + nhạc nền (v2.8.29 tắt hết kể cả SFX), speech/voice/dialogue/narration/voiceover=false. Prompt gửi API gỡ chữ thoại trong ngoặc kép (tránh kích TTS), động từ shouts/yells/speaks/says đổi thành silently mouths, cuối prompt gắn khối Visual lip-sync only: silently mouths đúng nhịp âm tiết, Audio: NO spoken dialogue, NO voiceover, NO human speech audio, completely muted vocals, Keep ambient background sounds and sound effects (SFX) only kèm danh sách SFX cụ thể của cảnh (sfxCues/audioDirection/musicMood, lọc mệnh đề giọng), negative: no voice audio, no spoken words, no speech track, no narration, no vocal dubbing, muted dialogue. Công tắc trở lại nhãn Chỉ SFX, không thoại AI (ghép thoại chuẩn sau); ghép thoại + ghép SFX từng cảnh trong Biên Tập giữ làm dự phòng. Backup: backup-v2.8.29-before-v2.8.30.

## v2.8.27
- Vá sạch Chỉ SFX (lee báo có cảnh sạch, có cảnh vẫn nói): rà cả 45 prompt Master v10 Năm Anh Em Bầu Tiên tập 1, gỡ mọi đường lọt tiếng người khỏi prompt gửi API — đoạn Lời dẫn đi trước/giọng người kể, "<Tên> nói bằng giọng… chỉ nói đúng một lần", khóa ánh mắt đối thoại còn chữ thoại/nghe, động từ hét/kêu/thì thầm/ra lệnh/gọi tên/đáp/hỏi, thoại không ngoặc kép sau nhãn người nói/động từ, đầu ÂM THANH ĐI TRƯỚC tool tự chen, lip-sync/khẩu hình khớp lời, câu âm thanh gộp nhắc giọng/thoại/ducking. Prompt gửi chỉ còn nhép miệng câm theo số âm tiết/thời lượng, khóa tuyệt đối không tiếng người ở đầu và cuối prompt, chỉ SFX + nhạc nền; cảnh dẫn chuyện môi trường khóa mọi miệng khép chặt không cử động môi. Retry/rút gọn/dịch tiếng Anh lọc lại trước khi gửi, Audit & Patch không thêm đoạn dẫn/khóa giọng/lip-sync khớp lời. Payload API thêm speech/voice/dialogue/narration/voiceover/enable_speech/generate_speech/with_speech=false (giữ enable_audio cho SFX, API từ chối cờ lạ tự gửi lại không cờ). Log ghi hash + xem trước prompt đã làm sạch. Prompt lưu trữ/Excel/phụ đề giữ nguyên thoại để ghép thoại chuẩn sau. Backup: backup-v2.8.26-before-v2.8.27.

## v2.8.26
- Sửa công tắc Chỉ SFX (lee báo người dẫn chuyện im nhưng nhân vật vẫn nói thoại): chữ thoại trong ngoặc kép còn nằm trong prompt gửi API đã kích hoạt model đọc thành tiếng dù speech=false. Nay khi bật Chỉ SFX, prompt gửi API gỡ hẳn mọi chữ thoại/dẫn chuyện trong ngoặc kép, khối AUDIO FIRST dialogue, mô tả giọng và động từ phát thoại, chỉ giữ mô tả nhép miệng câm theo số âm tiết + thời lượng ước tính, khóa im lặng tuyệt đối từ mọi nhân vật và người dẫn chuyện, chỉ SFX + nhạc nền. Prompt lưu trữ/Excel/phụ đề giữ nguyên thoại để ghép thoại chuẩn sau; Audit & Patch không thêm chữ thoại/chỉ thị phát giọng mới, tạo thủ công/tạo lại bám khung cùng biến đổi lúc gửi. Backup: backup-v2.8.25-before-v2.8.26.

## v2.8.25
- Menu nhanh LÀM PHIM Tab 3 chuyển từ góc dưới lên giữa thanh đầu trang, giữa tên tập phim và nhóm Xuất/Nạp, tự xuống hàng khi màn hẹp. Thêm mục 5 Video đang tạo: bấm là cuộn tới cảnh đang tạo hoặc video mới nhất, chưa có thì tới mục 4 Tạo video. Số video/điều kiện và các mục 1-4 giữ nguyên.

## v2.8.24
- Thêm công tắc Chỉ SFX, không thoại AI (ghép thoại chuẩn sau) ở LÀM PHIM Tab 3 mục Tạo video, lưu theo dự án, mặc định tắt. Bật lên: prompt gửi API khóa không phát giọng người, chỉ SFX + nhạc nền; thoại nguyên văn chỉ làm mốc lip-sync, miệng mở/đóng đúng nhịp âm tiết, bắt đầu/dừng đúng lúc, người nghe miệng đóng, mắt nhìn nhau. Prompt lưu trữ/Excel/phụ đề giữ nguyên thoại. Audit & Patch và tạo thủ công đều theo công tắc.
- Thoại ghép theo cảnh: nạp mp3/wav/m4a trên card cảnh Tab 3 hoặc thanh Thoại ghép trong Biên Tập Video, căn đầu cảnh, lớp Thoại ghép trộn preview/xuất cùng SFX/nhạc, mute hoặc xóa bằng dấu × từng cảnh, lưu bền IndexedDB qua reload/chuyển dự án/nâng cấp. Backup: backup-v2.8.23-before-v2.8.24.

## v2.8.23
- Làm gọn giao diện Làm phim Tab 2/Tab 3 theo lee: ẩn các đoạn text giải thích dài, badge phong cách và ghi chú phụ; trạng thái thư mục rút ngắn còn đường dẫn + Chọn lại thư mục gốc; ô nhập/prompt/kịch bản tối đa 3-4 dòng, cuộn trong ô và kéo giãn được. Tiêu đề, nhãn, nút, lỗi/cảnh báo, số lượng, thoại và prompt giữ nguyên; MV giữ nguyên.

## v2.8.22
- Bổ sung nhận diện đạo cụ chuông đồng, trống đất, quả bầu, bùa gỗ, giỏ hạt giống, xích giấy, bình gốm, gậy sáo trúc cho ảnh anhdaocu và chống trùng khung cuối v2.8.21, tránh lọc oan ảnh đạo cụ của Năm Anh Em Bầu Tiên. Backup: backup-v2.8.21-before-v2.8.22.

## v2.8.21
- Chống trùng ảnh đạo cụ với khung cuối anhcuoi theo lee: ảnh anhdaocu hoặc ảnh đạo cụ tùy chỉnh tải từ PC nếu trùng hệt/gần như trùng khung cuối (vân tay ảnh cảm nhận 16x16, đạo cụ đã thấy rõ trong anhcuoi) thì bỏ qua không chụp/gửi lại, có log lý do; chỉ gửi ảnh đạo cụ khác góc/trạng thái hoặc đạo cụ bị che/không rõ trong khung cuối. Ảnh đạo cụ trùng nhau cũng chỉ giữ một. Backup: backup-v2.8.20-before-v2.8.21.

## v2.8.20
- Khóa ánh mắt đối thoại phim theo lee: hai nhân vật đối thoại phải quay thân/đầu đúng hướng nhau, người nói nhìn thẳng mặt người nghe suốt câu thoại, người nghe nhìn lại đúng mặt người nói, ánh mắt khớp và phản ứng đúng nhịp, máy lệch trục thấy rõ cả hai mặt; tuyệt đối không nhìn máy quay/chỗ khác/khoảng không khi nói. Chỉ thị phân tích phim full/compact và Excel/script Năm Anh Em Bầu Tiên tập 1 đồng bộ đủ 40 cảnh thoại nhân vật. Backup: backup-v2.8.19-before-v2.8.20.

## v2.8.19
- Chuẩn hình ảnh phim 2D theo lee: chuẩn phim điện ảnh 2K, sắc nét rõ chi tiết, không mờ, không nhòe; bảng màu dịu nhẹ hoài cổ, trầm ấm phai nhẹ kiểu tranh dân gian xưa/gouache giấy cũ, giảm bão hòa, không sặc sỡ, không màu neon, không màu mè. Khóa phong cách Hoạt hình 2D dân gian cel quốc phong và chỉ thị phân tích phim cập nhật tiếng Việt; prompt Excel/Bible/script Năm Anh Em Bầu Tiên đồng bộ. Backup: backup-v2.8.18-before-v2.8.19.

## v2.8.18
- Prompt phim chuyển hoàn toàn sang tiếng Việt theo lee (AI hiểu tiếng Việt, không cần tiếng Anh nữa): phân tích phim full/compact và schema bắt buộc visualPrompt/motionPrompt tiếng Việt một đoạn, chỉ tên file anhcuoi/Avatar/Full và nhãn IMAGE giữ không dấu, tên gọi trong thoại có dấu. Cột Excel chuẩn vàng đổi thành Prompt Tiếng Việt 1 dòng; importer vẫn nhận Prompt Tiếng Anh/Prompt 1 dòng của file cũ. Khóa không gian, cấm tự bịa cửa, khóa tay/đạo cụ không tự xuất hiện, khóa lối vào và âm thanh đi trước đều viết tiếng Việt; QC/preflight nhận diện khóa tiếng Việt và vẫn nhận khóa tiếng Anh cũ. MV giữ nguyên prompt tiếng Anh như cũ. Backup: backup-v2.8.17-before-v2.8.18.

## v2.8.17
- Tự chữa cảnh ENVIRONMENT ONLY đã nhập bị suy nhân vật từ chữ nhắc tên (lee chụp cảnh #11 hiện Nối tiếp cảnh 10, ATC-Khung cuối cảnh #10 và thẻ Ong Lao Trong Bau/Cho Vang/Ho Ly Tam Nuong dù Excel ghi 0 tham chiếu). Khai báo ENVIRONMENT ONLY trong loại cảnh/cột tham chiếu là nguồn sự thật: import không gán ageVariants từ nhắc tên, dự án đã nhập tự sửa khi nạp/render không cần nhập lại Excel — xóa ageVariants/manualCharacters/characterRef nhiễm, đổi nhãn thành Cắt độc lập / Môi trường — không nối tiếp, ẩn thẻ anhcuoi/Avatar/Full, payload 0 ảnh nhân vật (ảnh tham chiếu tùy chỉnh lee tải lên vẫn giữ). Lee tự gán nhân vật thủ công vào cảnh môi trường thì tool gỡ khai báo môi trường để tôn trọng lựa chọn của lee.

## v2.8.16
- Sửa cảnh ENVIRONMENT ONLY/narrator/insert không người bị Audit & Patch đòi anhcuoi/Avatar/Full (lee báo cảnh #11: chưa có ảnh anhcuoi_C10.jpg/Avatar/Full để AI soi khung cuối thật). Cảnh môi trường là HARD CUT độc lập: bỏ qua Audit & Patch soi khung cuối, tạo trực tiếp từ prompt nguyên văn với 0 ảnh nhân vật (ảnh tham chiếu tùy chỉnh lee tự tải lên nếu có vẫn gửi), không đòi anhcuoi cảnh trước, không đòi Avatar/Full. Chữ HARD CUT/no anhcuoi trong Excel được nhận diện đúng, không hiểu nhầm thành nối tiếp. Cảnh nối tiếp thật sau đó (cảnh #12) vẫn bắt buộc anhcuoi_C11 khi cảnh #11 đã có video; cảnh nối tiếp thường thiếu khung cuối vẫn bị chặn như cũ.

## v2.8.15
- Sửa cổng QC chặn oan cảnh ENVIRONMENT ONLY/narrator-only/insert không người (lee báo cảnh #11 bóng quạt tím, thoại Người dẫn chuyện, Ho Ly chưa ra mặt bị báo chưa rõ nhân vật/tuổi). Cảnh ghi rõ ENVIRONMENT ONLY/NO PERSON/0 tham chiếu nhân vật và thật sự không có nhân vật gán tay được miễn nhân vật/tuổi/Avatar-Full, payload 0 ảnh tham chiếu; vẫn khóa prompt/không gian/thoại dẫn chuyện. Cảnh nhân vật thường thiếu nhân vật/tham chiếu vẫn bị chặn như cũ.

## v2.8.14
- Mở khóa âm thanh gốc bên Làm phim trong Biên Tập Video (lee báo video cảnh lỗi tải ngược từ PC vào biên tập mất lời thoại dù nghe trong cảnh vẫn có): lớp tiếng cảnh phim từ video tải ngược dùng blob URL khôi phục từ IndexedDB nay được preview và xuất nhận diện, thoại/SFX gốc phim nghe mặc định cả video AI lẫn tải ngược; vào thẳng editor sau reload tool tự khôi phục video tải ngược trước khi đẩy timeline. Lee tự mute thanh Video/lớp tiếng vẫn tắt đúng ý. MV giữ nguyên: âm thanh gốc clip MV vẫn tắt để bảo vệ bài hát, chỉ nhạc chính.

## v2.8.13
- Thêm ảnh tham chiếu tùy chỉnh theo cảnh tải từ PC ở cuối mục gán nhân vật thủ công (đạo cụ/vật/bối cảnh không phải nhân vật, vd 5 quả bầu màu cố định cảnh 1 dùng lại cảnh 4): nhiều ảnh/cảnh, xem trước, sửa nhãn, dấu × xóa từng ảnh, lưu bền trong dự án qua reload/chuyển dự án/nâng cấp. Khi tạo video gửi đúng thứ tự anhcuoi IMAGE 1, anhdaocu, ảnh tham chiếu tùy chỉnh, Avatar/Full; ghi chú OBJECT/PROP/LOCATION khóa đúng màu/hình/số lượng/vị trí, không bịa vật mới, không phải khung đầu. Audit & Patch bước 2/4 và tạo thủ công đều gửi kèm. Excel xuất/nhập giữ nhãn + tên file metadata, ảnh giữ trong tool và tự gắn lại khi nhập vào dự án cũ.

## v2.8.12
- Video tải ngược lưu bền như video AI tạo (lee báo tạo video 30 phút, phải canh tải xuống rồi tải ngược lên lại): file MP4/WebM tải ngược từng cảnh, hàng loạt hoặc kéo-thả được lưu vào IndexedDB theo dự án + cảnh, reload/chuyển dự án/nâng cấp tự khôi phục preview, khung đầu/cuối, xuất ZIP và Biên Tập Video dùng bình thường. Không tự xóa khi reload/render; muốn xóa bấm dấu × nhỏ ở góc trên phải video, có xác nhận, chỉ xóa đúng cảnh đó, cảnh/dự án khác và file gốc trên máy giữ nguyên. Lưu vào thư mục dự án vẫn là bonus khi có quyền ghi; IndexedDB đầy thì tool báo trung thực chưa lưu bền được thay vì báo thành công giả.

## v2.8.11
- Sửa lỗi tưởng mất sạch ảnh tham chiếu cũ sau nâng cấp/tạo tập mới (lee báo): dự án phim cũ vẫn nằm trong kho nhưng trước đây không có đường quay lại. Thêm ô **Dự án phim** ở đầu LÀM PHIM Tab 2 (Kịch bản & thông tin tập phim) và Tab 3 mục 1, liệt kê mọi dự án phim kèm tên tập, số nhân vật, số ảnh tham chiếu, số cảnh và dấu đang mở; chọn dự án là quay lại nguyên vẹn nhân vật/Avatar/Full/phân cảnh/phong cách. Đang mở dự án trống mà dự án khác có ảnh thì tool cảnh báo rõ ảnh cũ chưa mất, không cần tạo lại. Bấm Tập phim mới ghi rõ tập cũ + ảnh giữ nguyên, quay lại bằng ô Dự án phim. Nhập storyboard Excel khi dự án đang mở trống mà dự án khác có ảnh: tool hỏi nhập vào dự án có ảnh hay dự án trống trước khi thay phân cảnh; nhập vào dự án có ảnh thì khôi phục/giữ nguyên mọi ô Avatar/Full theo tên nhân vật, không ghi đè. Nâng cấp/chuẩn hóa dữ liệu giữ nguyên avatarYoung/avatarOld/fullYoung/fullOld/faceAvatar/front/refYoung/refOld/fullVariants.

## v2.8.10
- Sửa nhập storyboard chuẩn vàng báo không tìm thấy hàng tiêu đề khi Excel dùng tiêu đề biến thể như Prompt 1 dòng / Prompt Chuẩn Muse / Lời thoại (Viết mới) và có hàng tiêu đề/ghi chú phía trên header (lee nhập Master tập 1 Năm Anh Em Bầu Tiên). Bộ nhận diện cột mở rộng alias cho prompt/thoại/nội dung/SFX/không gian/tay-đạo cụ/góc máy/audit, tiêu đề chuẩn vàng gốc vẫn ưu tiên tuyệt đối, hàng title không bị nhận nhầm. Thoại tên có dấu và tham chiếu nhân vật giữ nguyên khi nhập. Mọi chức năng đang ổn giữ nguyên.

## v2.8.9
- Sửa Tập phim mới còn kẹt tên phim cũ (lee báo): tập mới nay trống thật — tên tập phim để trống cho lee tự nhập, kịch bản trống, không còn tên/kịch bản/nhân vật mẫu Bùi Tịch hardcode, thư mục và phân cảnh trống, chỉ giữ mặc định độ dài/tỉ lệ/phong cách. Bấm Tập phim mới ở Tab 2 render lại đúng Tab 2 và focus thẳng ô tên tập phim, thông báo "Đã tạo tập phim mới trống — nhập tên tập phim". Tập cũ vẫn giữ nguyên trong danh sách dự án, MV Bài hát mới nguyên vẹn. Backup: backup-v2.8.8-before-v2.8.9.

## v2.8.8
- Chuyển toàn bộ mục Kịch bản & thông tin tập phim từ LÀM PHIM Tab 3 sang Tab 2 Làm phim theo lee (nơi bắt đầu luôn là ảnh tham chiếu): tên tập phim, Tạo thư mục/Mở lại dự án/Lưu dự án/Tập phim mới, trạng thái thư mục, độ dài tập, tỉ lệ khung hình và phong cách phim nằm ở đầu Tab 2, ngay trên ảnh tham chiếu nhân vật. Tab 3 mục 1 đổi thành Dán prompt kịch bản, chỉ còn ô kịch bản/thoại, nhập SRT và checklist; checklist thiếu tên/phong cách bấm vào tự sang Tab 2 đúng ô. Dữ liệu dùng chung một nguồn, MV Tab 2 nguyên vẹn, parser/khóa phong cách/cách ly Avatar-Full/Tạo all/Audit & Patch giữ nguyên. Backup: backup-v2.8.7-before-v2.8.8.

## v2.8.7
- Thêm mục Kịch bản & thông tin tập phim ở đầu LÀM PHIM Tab 2 làm nơi bắt đầu từ ảnh tham chiếu: tên tập phim, thời lượng và kịch bản tập nhập tại Tab 2, dùng chung dữ liệu đồng bộ Tab 3, rồi tạo Avatar + Full nhất quán ngay bên dưới. Mọi chức năng đang ổn giữ nguyên: parser, khóa phong cách, cách ly Avatar/Full, Tạo all, Audit & Patch.

## v2.8.6
- Cách ly tuyệt đối ô Avatar và ô Full khi tạo/tải lên nhân vật phim (lee báo Tạo all cập nhật Avatar vào luôn ô Full, Anh Kim Full trẻ trùng Avatar). Avatar tạo/tải lên chỉ vào ô Avatar, Full tạo/tải lên chỉ vào ô Full; Avatar không còn đi qua refPool/front để thăng lên Full. Trạng thái cũ đã nhiễm Full trùng Avatar tự được sửa khi nạp: giữ Avatar, xóa ô Full giả để Tạo all tạo Full ba góc thật. Tạo all chạy đúng thứ tự từng nhân vật: tạo Avatar, gán đúng ô Avatar, tạo Full dùng Avatar chỉ làm tham chiếu mặt, gán đúng ô Full, rồi mới qua nhân vật tiếp theo; Full trả về trùng URL Avatar bị coi là lỗi, tạo lại một lần với khóa ba góc mạnh hơn, không bao giờ gán Avatar vào ô Full. Ghi chú trang phục lấy từ prompt/cá tính lee viết, tool không còn tự thiết kế/ghi đè trang phục khi đã có prompt Full của lee.

## v2.8.5
- Sửa ô Prompt khóa phong cách chung bị trắng sau khi dán prompt tổng text thuần, bấm Gán rồi tạo nhân vật (lee báo trên v2.8.4). Khóa lee gán/dán nay lưu thêm khóa dự phòng theo từng dự án và tự khôi phục nếu trường dự án bị trống khi nạp dữ liệu/reload/xóa nhân vật; nhãn ô khóa hiện số ký tự + phong cách để lee kiểm tra ngay. Parser text thuần dừng khóa phong cách trước dòng Quy tắc đội hình và không còn ăn mất đầu prompt Full ba góc. Quan trọng: render Tab 2 không còn ghi đè prompt Avatar/Full/cá tính lee đã gán thành template photographic nhân vật phụ — tool chỉ điền chỗ trống, mọi thể loại theo prompt/khóa của lee. Cổ phong giữ nguyên nhờ prompt/khóa của chính dự án.

## v2.8.4
- Gỡ khóa cứng thể loại khỏi tạo nhân vật phim (lee chốt: tool làm nhiều thể loại, không khóa cứng được). Prompt tổng, khóa phong cách chung lee dán và phong cách phim lee chọn là nguồn sự thật duy nhất: khóa không còn tự nhảy về live-action khi render/đổi tab/lưu tải lại/xóa all nhân vật; Tab 2 Tạo nhân vật có dropdown Phong cách phim đồng bộ Tab 3; gán prompt tổng có khóa Hoạt hình 2D dân gian cel quốc phong tự chọn đúng phong cách 2D. Tạo Avatar/Full không còn chèn adult/18+/live-action/cinematic/dây chuyền/Bùi Tịch; tuổi giữ đúng lee viết (Anh Kim 10 tuổi), Full khóa cứng ba góc toàn thân đầu-tới-chân, Avatar chỉ tham chiếu mặt/phong cách. Dự án cổ phong giữ nguyên nhờ prompt/khóa của chính dự án mang chữ live-action; delta prompt cổ phong chỉ là gỡ phần tool tự chèn.

## v2.8.3
- Đổi tên hiển thị MV Whisk Studio thành Tool Tạo Video Master trong UI/logo/title/manifest. Giữ nguyên đường dẫn dữ liệu, repo, tên gói cài đặt và updater để nâng cấp/dự án cũ không mất. Mọi chức năng đang ổn giữ nguyên.

## v2.8.2
- Thêm nút Xóa nhanh nhân vật: chọn xóa ô nhân vật trống hoặc xóa all + dọn kho sạch, có xác nhận trước khi xóa all. Phong cách phim đổi thành dropdown xổ xuống gọn 2 lựa chọn. Icon âm nhạc/logo trang đổi dạng khung phát + nốt nhạc gọn đẹp. Mọi thứ đang ổn giữ nguyên.

## v2.8.1
- Xóa hẳn Đạo diễn thể loại khỏi LÀM PHIM. Phong cách phim chỉ còn Cổ phong điện ảnh Trung Hoa và Hoạt hình 2D dân gian cel quốc phong (prompt quốc phong cel + negative no 3D CGI/photorealism/donghua bán hiện thực). Mọi thứ đang ổn giữ nguyên: thoại, tham chiếu, Audit & Patch, tạo thủ công, cố định trang, thẻ cảnh gọn.

## v2.8.0
- Thêm ảnh đạo cụ chốt anhdaocu_C{cảnh trước}, anhdaocu1_C{cảnh trước} (tối đa 3) chỉ khi cảnh trước thật có đạo cụ: tạo xong video tool chụp 2-3 ảnh theo mốc thời gian kèm khung cuối. Bước 2 và bước 4 gửi anhcuoi IMAGE 1, anhdaocu, rồi Avatar/Full, note rõ ảnh đạo cụ + khung cuối giúp AI nhận biết thật sát hình dạng/trạng thái đạo cụ. Cảnh 1, thoại, tên tham chiếu, thủ công, cố định trang và thẻ cảnh gọn giữ nguyên.

## v2.6.4
- Đưa khung chat báo lỗi từng cảnh phim nằm đúng dưới ô Prompt video phim — sửa được, trước khối Prompt gửi API. Chỉ đổi vị trí hiển thị; logic chat, hoàn tác prompt gốc, thoại, anhcuoi/Avatar/Full, payload và neo cố định trang giữ nguyên.

## v2.6.2
- Import Excel v13 Cảnh 1–63 (Intro 1–3 trong ngoặc, tổng 630s) đạt preflight 63/63: nhận diện intro trong mã cảnh/cụm, không cộng thêm 3 cảnh giới thiệu thành lưới 66/660s; khóa Geography/No spawn extra doors và spatialAnchor cột G được công nhận tương đương Spatial lock. Prompt nguyên văn, thoại, anhcuoi/Avatar/Full và neo cuộn giữ nguyên.

## v2.6.1
- Gộp Visual/Motion prompt trùng nhau bên phim thành một ô Prompt video phim duy nhất; MV giữ nguyên. Prompt gửi API, thoại, anhcuoi/Avatar/Full và neo cuộn trang giữ nguyên.

## v2.6.0
- Sửa nhảy trang khi bấm tạo video cảnh 5 xuống cảnh 8/9: thẻ cảnh phim có neo data-songscene, giữ đúng vị trí thẻ đang thao tác qua render và media tải xong; khung media dự trữ tỉ lệ. Chỉ hiển thị/cuộn.

## v2.5.9 — Cố định vị trí trang khi thao tác

- Lee báo mỗi lần bấm tạo video/thao tác tool load lại video/hình ảnh làm trang nhảy linh tinh, phải lăn chuột tìm lại chỗ đang tạo. Nay render lại giữ cố định vị trí cuộn và neo thẻ cảnh đang xem, media tải phía sau không kéo trang đi.
- Chỉ chạm hiển thị/cuộn, không đụng prompt, thoại, khung cuối, Avatar/Full hay dữ liệu dự án. Kiểm chứng mock render action scroll unchanged; validate + update-compat PASS.

