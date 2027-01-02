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

## v2.5.8 — Sửa chọn Bà Chu bấm Gán vẫn báo chọn nhân vật

- Lee chọn Bà Chu rồi bấm Gán, tool vẫn nói chọn nhân vật trước. Nguyên nhân: thẻ cảnh phim không có dấu data-songscene (chỉ card MV có), nút Gán tìm ô chọn qua card đó nên không đọc được lựa chọn của lee.
- Nút Gán nay đọc đúng ô chọn theo mã cảnh đang bấm; nhân vật import từ Excel chưa có mã thẻ thì ô chọn dùng tên nhân vật, khớp tên chuẩn hóa không dấu. Mọi thứ khác giữ nguyên, chỉ cảnh lee gán mới sửa.
- Kiểm chứng mock chọn Bà Chu không mã thẻ: payload anhcuoi_C1.jpg,Bui_Tich_Avatar.jpg,Bui_Tich_Full.jpg,Ba_Chu_Avatar.jpg,Ba_Chu_Full.jpg, Excel đúng cảnh có tên/ref, cảnh khác nguyên; validate + update-compat PASS.

## v2.5.7 — Gán nhân vật nhất quán thủ công vào đúng một cảnh

- Lee duyệt giữ nguyên mọi thứ đang ổn, chỉ thêm gán thủ công và sửa đúng cảnh lee chọn. Mỗi thẻ cảnh phim có ô chọn nhân vật + nút Gán vào cảnh; nhân vật đã gán hiện chip gỡ đúng cảnh đó.
- Khi gán: Avatar/Full của nhân vật vào payload sau anhcuoi_C{cảnh trước} (nếu nối tiếp), tên đúng nhân vật được ghi vào nội dung kịch bản và cột Nhân vật & Ảnh tham chiếu của đúng cảnh đó khi xuất Excel/CSV chuẩn vàng.
- Không sửa prompt chuẩn vàng, thoại, khung cuối hay bất kỳ cảnh nào khác. Kiểm chứng mock gán Diệp Thanh Yến vào một cảnh: payload anhcuoi + Avatar/Full cũ + Avatar/Full mới đúng thứ tự, Excel cảnh được gán có tên/ref, Excel cảnh kề byte-identical; validate + update-compat PASS.

## v2.5.6 — Khung cuối master v4 đúng tên anhcuoi_C{trước}.jpg IMAGE 1

- Lee chụp cảnh 2/3: card có khung cuối nhưng khung đầu cảnh sau không bám, hỏi tool có áp dụng đúng quy tắc đặt tên ảnh khung cuối đã bàn không. Nguyên nhân: Excel master v4 cột tham chiếu chỉ ghi FullTre, không ghi anhcuoi, nên import mặc định new-location và payload chỉ gửi Avatar/Full; prompt Excel cũng không gán tên ảnh nào.
- Master 16 cột là chuỗi liên tục có audit/tay/spatial: cảnh sau mặc định nối tiếp khung cuối cảnh trước, trừ khi ghi rõ hard cut/flashback/dream/time-skip. Payload đúng thứ tự IMAGE 1 = anhcuoi_C{cảnh trước}.jpg khung đầu nguyên văn, sau đó Avatar/Full từng nhân vật có tên không dấu.
- Đầu prompt gán rõ IMAGE 1 = anhcuoi_C{trước}.jpg exact first frame, IMAGE 2/3 = Avatar/Full identity only; reference sheet nhãn lớn IMAGE 1 · anhcuoi_C{trước}.jpg · EXACT FIRST FRAME, ảnh nhân vật IDENTITY ONLY.
- Kiểm chứng mock cảnh 2→3 payload anhcuoi_C2.jpg,Bui_Tich_Avatar.jpg,Bui_Tich_Full.jpg đúng thứ tự, prompt head gán tên, hard cut rõ ràng không gửi anhcuoi; validate + update-compat PASS. API thật chờ lee tạo lại cảnh 3.

## v2.5.3 — Prompt Excel chuẩn vàng gửi nguyên văn, tool chỉ gắn ảnh

- Lee chốt: kịch bản prompt đã có sẵn trong Excel, tool chỉ có trách nhiệm đưa đúng khung cuối và Avatar/Full lên, không thêm gì nữa.
- Gỡ toàn bộ sửa prompt chuẩn vàng: không dialogue-first sắp xếp lại, không chèn Spatial/master lock, không câu Begin exactly, không lọc 2K, không identity/motion append, không rút gọn/cắt cụt, không cắt câu mẫu tóc/MV khỏi prompt golden. Prompt một dòng gửi byte-for-byte đúng ô Excel (chỉ ký tự xuống dòng nếu có mới thành dấu cách).
- Ảnh đúng kế hoạch: cảnh nối tiếp IMAGE 1 anhcuoi + Avatar/Full, cảnh cắt cứng chỉ Avatar/Full không khung cuối, Intro bối cảnh 0 ảnh. Log ghi độ dài + hash prompt nguyên văn để đối chiếu.
- Kiểm chứng mock nhập đúng file master v4 của lee: preflight 63/63 chặn 0, prompt gửi đi khớp nguyên văn 63/63 cảnh, Intro 1 0 ảnh, Intro 2/3 Avatar+Full cắt cứng; validate + update-compat PASS. API thật chờ lee test 1 cảnh.

## v2.5.2 — Gỡ prompt 2K khỏi mọi video, chỉ giữ tạo ảnh Thumbnail + Workflow

- Lee chỉ rõ prompt 2K dài chỉ áp dụng tạo ảnh nhóm Thumbnail và Workflow. Tool nay khóa phạm vi: khối Canon EOS R5/subsurface/vóc dáng người mẫu chỉ chèn khi tạo ảnh Thumbnail hoặc ảnh Workflow; cấm tuyệt đối ở video phim, video MV, video Workflow, video từ thumbnail, ảnh Full và ảnh cảnh MV/phim. Cổng gửi video còn lọc bỏ khối 2K nếu prompt cũ lỡ chứa, giữ nguyên thoại.
- Cảnh master ghi nối tiếp khung cuối/anhcuoi thì gửi IMAGE 1 khung cuối cảnh trước kèm Avatar/Full; Intro 2 master là teaser cắt cứng nên chỉ Avatar/Full, không ép khung cuối cảnh 1. Prompt thoại vẫn lên đầu, không cộng khối 2K làm dài 3074 ký tự nữa.
- Kiểm chứng mock phạm vi 2K, lọc prompt video, Intro 2 cắt cứng và cảnh nối tiếp nhận anhcuoi; validate + update-compat PASS. API thật chờ lee test 1 cảnh.

## v2.5.1 — Sửa video phim im ru không lời thoại

- Lee báo nâng cấp xong video không có lời thoại. Nguyên nhân: prompt master đặt Spatial lock dài trước câu thoại (thoại nằm khoảng ký tự 900–1450), model ưu tiên hình/khóa địa lý và bỏ tiếng nói; thêm nữa cờ audio từng bị API từ chối một lần thì tool ghi nhớ tắt vĩnh viễn, và chế độ Khóa mặt đầy đủ không đi đường prompt thoại.
- Sửa prompt gửi API theo thoại-first: người nói tên không dấu + khóa giọng cố định + câu thoại nguyên văn đúng một lần + đóng miệng/lip-sync + người nghe im lặng đứng đầu prompt; phần hình, Spatial lock, neo tay/đạo cụ giữ phía sau. Người dẫn chuyện voice-only lên đầu, Intro bối cảnh ENVIRONMENT ONLY không người. Cảnh phim có thoại/dẫn truyện luôn ép lại enable_audio/generate_audio/with_audio (API từ chối thì tự gửi lại không cờ, không trùng task), kể cả chế độ Khóa mặt đầy đủ.
- Kiểm chứng mock: cảnh Bà Chu thoại nguyên văn một lần trong 420 ký tự đầu, đúng speaker/voice/mouth/lip-sync/người nghe im lặng; narrator environment-only; validate + update-compat PASS. API thật chờ lee test rẻ 1 cảnh thoại.

## v2.5.0 — Master Excel bắt buộc khi phân tích, cách ly phim khỏi MV, cổng Avatar/Full/anhcuoi

- Phân tích phim nay dùng đúng schema master 4 sheet/16 cột: floor plan la bàn trước phân cảnh, mỗi cảnh bắt buộc spatialAnchor + handPropLock + preSceneAudit, prompt gắn Spatial lock + DO NOT invent any extra doors, windows, or wall openings + cấm đạo cụ tự sinh trong tay, thoại cổ phong kiếm hiệp. Thiếu trường mà suy được từ địa lý/đạo cụ/cảnh trước thì tool tự sửa; không suy được hoặc thoại còn tôi/tao/mày/ba hôm thì chặn trước khi nạp, phân cảnh cũ giữ nguyên và AI được thử lại với lỗi cụ thể. Merge không còn làm rơi ba trường master.
- Cách ly phim khỏi MV: phân tích phim (kể cả lượt retry gọn) không còn nhận prompt đạo diễn MV ballad/ẩn dụ lời/sân khấu/thắng cảnh/mẫu tóc; dự án phim không giữ trạng thái tóc MV, MV ngắn, thắng cảnh hay trường ẩn dụ/thể hiện trong cảnh, nhân vật và khi đẩy sang Biên Tập Video. MV giữ nguyên.
- Cổng ảnh tham chiếu trước khi tốn tiền tạo video phim: cảnh nối tiếp gửi đúng thứ tự IMAGE 1 anhcuoi_C{cảnh trước} + Avatar/Full từng nhân vật trong cảnh; cảnh cắt cứng chỉ Avatar/Full, tuyệt đối không gửi khung cuối; Intro bối cảnh 0 ảnh. Thiếu/trùng Avatar-Full, thiếu/sai tên khung cuối, tắt gửi ảnh tham chiếu hoặc chế độ thoại 0 ảnh đều bị chặn rõ lý do trước API, log ghi đúng tên/thứ tự payload và đối chiếu lại sau khi chuẩn bị ảnh. Không còn cap/bỏ qua ảnh lặng lẽ.
- Kiểm chứng mock: import đúng file master 63/63 cảnh, 8 voice anchor, floor plan 22 dòng, spatial/hand/audit đủ 63/63; schema thiếu được sửa/chặn; prompt phim không dấu MV; payload cắt cứng/nối tiếp/intro/thiếu Full đúng chuẩn; validate + update-compat + LAN harness PASS. API thật vẫn chờ lee test 1 cảnh cắt cứng + 1 cảnh nối tiếp.

## v2.3.9 — Intro 1 bối cảnh only, người dẫn chuyện lên đầu prompt

- Lee tạo cảnh 1 thấy nhân vật xuất hiện, không nghe giới thiệu. Excel Intro 1 đúng: chỉ bối cảnh trấn biên viễn/miếu, không lộ mặt, người dẫn chuyện voice-only, không ảnh tham chiếu nhân vật.
- Nguyên nhân tool: khóa kiểm toán đạo cụ/địa lý dài chèn trước prompt chuẩn vàng, câu dẫn truyện nằm gần cuối prompt rồi bị rút gọn cắt mất; model không thấy lệnh dẫn truyện nên tự bịa nhân vật trong sân.
- Sửa thứ tự lắp prompt vàng: chủ thể/thoại trước, khóa đạo cụ/địa lý sau (sửa đạo cụ khẩn vẫn trước). Intro 1 mở đầu ENVIRONMENT ONLY, NO PERSON AT ALL, câu dẫn nguyên văn ngay đầu, 0 ảnh nhân vật trong payload; Intro 2/3 nhân vật đóng miệng tuyệt đối, người dẫn chuyện voice-only.
- Kiểm chứng import đúng Excel chuẩn vàng v3: 63/63, Intro 1 ageVariants rỗng, refs 0, câu dẫn ở đầu prompt trước khóa; validate + update-compat PASS.

## v2.3.8 — Import Excel chuẩn vàng v2 đạt 63/63, hết chặn oan đèn/dao

- Lee nhập bộ Excel chuẩn vàng v2: preflight báo đạt 61 cảnh, tự sửa 29, chặn cảnh 50 đèn lồng và cảnh 52 dao, chưa nạp. Tổng vẫn 63 cảnh (61 đạt + 2 bị chặn), báo cáo nay ghi rõ đạt X/63.
- Nguyên nhân nhận sai: “đèn lồng buông thấp bên hông” bị hiểu là đặt đèn xuống nên mất trạng thái đang cầm, tới cảnh ném đèn bị coi chưa neo; dao găm/dagger chưa có trong từ điển, “dao rơi cạnh cột” chưa nhận là điểm neo, chữ blade chung bị tách thành đạo cụ đao riêng; đồ đeo người trong Character Anchor (coin at belt, sword at left hip) bị lây trạng thái cầm đèn trong cùng câu dài; câu cấm địa lý “never invent a new door / no second door” bị hiểu là tự tạo cửa.
- Sửa kiểm toán đạo cụ: xét cửa sổ ±120 ký tự quanh đúng lần nhắc đạo cụ thay vì cả câu; buông thấp vẫn là đang cầm; dao găm rút từ vỏ thắt lưng, rơi cạnh cột/trên sàn, nhặt lên đều là chuỗi neo hợp lệ; blade chung không còn là đao riêng; đồ đeo người là neo sẵn; câu cấm địa lý không còn báo tự tạo cửa.
- Kiểm chứng import đúng file Tham_Tu_Bui_Tich_Tap_1_Prompts_Chuan_Vang_v2.xlsx: 63 cảnh, đạt 63/63, chặn 0, 8 voice anchor; validate + update-compat PASS.

## v2.3.7 — Hết lag nhóm Biên Tập Video + Dọn cache/dọn rác

- Lee báo xóa toàn bộ phân tích và video rồi vẫn lag, lỗi bắt đầu từ lúc tách Biên Tập Video ra nhóm riêng. Rà soát thấy: mỗi lần bấm vào nhóm là tool dọn sạch rồi tự đẩy lại toàn bộ, render lại WAV nhạc nền procedural đồng bộ trên luồng chính (vòng duck thoại O(mẫu × thoại) + Math.sin/exp từng mẫu), deep-copy nhân vật/clip kèm ảnh base64, lưu dự án editor đồng bộ, và renderAll dựng lại cả Tab MV + Editor ẩn kể cả dự án trống; object URL nhạc tự tạo cũ không được thu hồi.
- Chữ ký tự-đẩy (autoPushSig): dự án nguồn không đổi thì vào lại Biên Tập Video dùng ngay timeline đã đẩy, không dọn/dựng/render WAV/lưu lại; xóa phân tích, xóa/thêm video hay sửa thoại thì chữ ký đổi và tự đẩy lại sạch đúng thứ tự như cũ.
- Nhạc nền procedural tối ưu: bảng sin, bao hình suy giảm truy hồi, quét duck thoại một lượt O(mẫu + thoại); clip/nhân vật sao chép nông, không deep-copy base64; lưu dự án editor debounce 400ms, đóng trang chốt lưu; renderAll chỉ vẽ pane đang mở; rời Editor mới lưu phiên; thu hồi object URL nhạc tự tạo khi thay thế.
- Thêm nút 🧹 Dọn cache / dọn rác ở thanh công cụ Biên Tập Video, ngăn Cài đặt editor và Cài đặt > Bộ nhớ: chỉ dọn cache nén ảnh, khóa tạm/cache, Cache Storage, store editor mồ côi và nhạc tự tạo của dự án không đang mở, báo dung lượng giải phóng; giữ nguyên dự án, phân cảnh, nhân vật/ảnh Full, kho thumbnail, cài đặt và API.
- Kiểm chứng mock: chữ ký ổn định và đổi khi xóa video/phân tích, nhạc nền 60 giây render nhanh không im lặng, validate + update-compat, render scope đủ 9 tab. Dự án thật của lee là xác nhận cuối.

## v2.3.6 — Neo địa lý bối cảnh: hướng nhà, cửa, cổng, lối đi

- Lee nhấn mạnh khâu chỉ dẫn AI viết kịch bản là vô cùng quan trọng: phải viết rõ hướng nhà, bao nhiêu cánh cửa, cửa nằm hướng nào, cổng vào ở đâu, lối đi neo kỹ lưỡng; phòng 4 góc chỉ một hướng cửa ra mà nhân vật tự vẽ thêm bức tường làm cửa đi ra thì còn gì là phim.
- Sổ neo địa lý theo từng bối cảnh (geography registry): hướng nhà, từng bức tường, số cửa/cửa sổ và hướng/tường của từng cửa, cổng, lối đi/đường mòn, nội thất/điểm neo đạo cụ; phân tích xuất geographyAnchors từng cảnh (STEP 23).
- Trước mỗi cảnh tool rà toàn bộ cảnh 1 đến cảnh hiện tại lập sổ địa lý rồi mới áp khung cuối; khóa SPATIAL GEOGRAPHY LOCK đứng đầu prompt gửi API, ưu tiên cao nhất, supersede mọi câu chữ phía sau tự tạo lối ra.
- Đi ra qua tường/cửa chưa neo, cửa mới tự xuất hiện, mở cửa trên tường đặc đều bị QC/preflight bắt và sửa thành đi tới đúng cửa/cổng đã neo, mở bằng tay và đi ra lối đó; cấm tự tạo thêm cửa, cổng, cửa sổ, lỗ tường hay đường đi.
- Kiểm chứng mock phòng một cửa nam + cửa sổ đông + tường bắc đặc: cảnh sau đi ra tường bắc bị bắt/sửa về cửa nam, đi đúng cửa nam không chặn oan; validate + update-compat.

## v2.3.5 — Chống đơ trang sâu, chỉ nhân vật thật trong cảnh

- Lee báo trang đơ hiện nút Chờ: một cảnh gửi kèm Avatar/Full của cả 15 nhân vật. Nguyên nhân lọc nhân vật trong cảnh không đọc goldenPrompt/actionVi (tên không dấu Bui Tich) nên không khớp tên nào rồi fallback cả roster.
- Nay chỉ nhân vật thật sự trong cảnh, tối đa 4 người, người nói ưu tiên; cảnh phim không khớp tên trả rỗng, tuyệt đối không cả roster. Tổng ảnh tham chiếu cap 7 (khung cuối + tối đa 3 nhân vật Avatar/Full).
- Sheet tham chiếu ô nhỏ hơn theo số ảnh, chất lượng nén hơn, nhường luồng giữa các ảnh; ảnh data URL lớn nén xuống 1280px và cache.
- Kiểm toán đạo cụ cache theo fingerprint, hết O(n²) regex mỗi card; lưới cảnh content-visibility, thumbnail lazy, video cảnh không preload; lưu dự án không JSON.stringify đồng bộ media base64 chặn luồng chính.
- Kiểm chứng validate + update-compat, render scope đủ 9 tab.

## v2.3.3 — Neo đạo cụ bắt buộc, rà toàn bộ cảnh 1 đến hiện tại

- Lee tạo lại cảnh 14 vẫn cầm đèn lồng: prompt ghi cầm đèn lấn át khóa nguồn gốc nằm cuối prompt. Nay kiểm toán neo đạo cụ đứng đầu prompt gửi API, ghi rõ ưu tiên cao nhất, supersede mọi câu chữ phía sau đặt đạo cụ chưa neo vào tay.
- Sổ neo đạo cụ (prop anchor registry): mỗi đồ vật/đạo cụ/dụng cụ cầm được phải neo ở cảnh trước tại vị trí và điểm tựa chính xác, kèm cảnh đặt và trạng thái. Nhân vật chỉ cầm sau khi đi tới đúng điểm neo, dừng cạnh, với tay nắm có tiếp xúc, nhấc lên; hoặc được trao tay thấy rõ.
- Prompt ghi holding/carrying không tạo ra đạo cụ: cầm trong tay mà chưa neo + chưa có nhịp đi lấy thì QC/preflight bắt sửa thành hiện đạo cụ đặt sẵn tại điểm neo rồi đi tới lấy, bất kể cảnh nối tiếp hay độc lập; hai tay bận thì chặn. Cấm teleport đạo cụ vào tay.
- Trước mỗi cảnh tool rà toàn bộ prompt/nội dung từ cảnh 1 đến cảnh hiện tại, lập sổ tay trái/phải + registry neo, rồi mới áp khung cuối; khung cắt nửa người không thấy tay giữ nguyên trạng thái đã rà.
- Chỉ dẫn phân tích thêm STEP 22 bắt AI neo mọi đạo cụ từ khi viết kịch bản, xuất propAnchors từng cảnh.
- Kiểm chứng mock cảnh 14 ghi cầm đèn chưa neo bị bắt/sửa, neo cảnh 12 trên bậc đá + đi lấy đúng không chặn oan, validate + update-compat.

## v2.3.2 — Nút mute và con mắt ẩn/hiện từng thanh timeline

- Mỗi thanh trong timeline Biên Tập Video có nút 👁 ẩn/hiện; thanh có âm thanh (Video, Nhạc, Nhạc +, SFX/tiếng cảnh, lớp video) thêm nút 🔊/🔇 mute. Thanh SFX và lớp chèn thêm nút 🗑 xóa thanh khỏi timeline, Ctrl+Z hoàn tác.
- Sound effect (tiếng cảnh thoại/SFX) xóa được ngay trên thanh SFX, hoặc mute/ẩn mà không xóa.
- Trạng thái lưu theo dự án, preview và bản xuất cùng tuân thủ: phụ đề ẩn không đốt chữ, Video ẩn xuất nền đen, Video mute loại tiếng cảnh, Nhạc mute/ẩn loại nhạc chính, lớp/SFX mute/ẩn bị loại khỏi bản xuất. Log xuất ghi rõ trạng thái từng thanh.
- Kiểm chứng mock toggle từng thanh + SFX mute/ẩn/xóa + xuất loại thanh tắt, validate + update-compat PASS, render scope đủ 9 tab.

## v2.3.1 — Khóa nguồn gốc đạo cụ, sổ trạng thái liên tục mọi cảnh trước

- Trước cảnh tiếp theo tool quét lại toàn bộ prompt/nội dung các cảnh trước, lập sổ trạng thái: tay trái/tay phải cầm gì hoặc trống, đạo cụ gần đó và nguồn gốc, địa điểm, trang phục.
- Đạo cụ cầm trong tay lần đầu không có nguồn gốc (chưa từng cầm, chưa thấy đặt gần đó, không trao tay, không nhặt) bị cổng QC/preflight bắt: tự sửa thành đi tới nơi đặt đạo cụ, với tay nắm, nhấc lên rồi mới cầm; hai tay đều bận thì chặn tạo, yêu cầu thêm nhịp đặt bớt/đi lấy hoặc gỡ đạo cụ.
- Khung cuối cắt nửa người không thấy tay: giữ nguyên trạng thái tay của sổ liên tục, cấm AI bịa đạo cụ trong tay khuất (cảnh 13 kiếm tay trái, tay phải trống không được thành cảnh 14 cầm đèn lồng).
- Khóa PROP PROVENANCE chèn vào prompt gửi API mọi cảnh phim nối tiếp, gồm storyboard chuẩn vàng và cảnh thoại.

## v2.3.0 — Nhóm Biên Tập Video riêng, tự đẩy video thành công

- Lee báo chuyển sang biên tập phim vẫn kẹt MV nhạc, video tạo thành công không thấy đẩy vào editor. Nguyên nhân editor nằm trong nhóm TẠO MV và mở lại dự án biên tập cũ.
- Nay **Biên Tập Video** là nhóm menu riêng độc lập, không dính TẠO MV/LÀM PHIM/AFFILIATE; mọi video sau này đều biên tập và xuất ở nhóm này.
- Bấm vào Biên Tập Video (hoặc nút biên tập từ MV/phim): dọn sạch timeline/lớp/phụ đề/nhạc cũ, tự đẩy toàn bộ video đã tạo thành công của dự án hiện tại đúng thứ tự cảnh — phim kèm phụ đề thoại, thẻ tiêu đề, nhạc nền cổ phong, tiếng cảnh; MV kèm phụ đề/SRT và nhạc MV. Thiếu cảnh báo rõ, chưa có video thì editor sạch trống, không kẹt dự án cũ.
- Kiểm chứng mock phim + MV đẩy sạch, validate + update-compat, render scope đủ tab/menu.

## v2.2.2 — Gắn sâu Avatar/Full cảnh nối tiếp, không còn mỗi khung cuối

- Lee báo vẫn chỉ tải mỗi ảnh khung cuối, nhân vật tham chiếu không tải lên. Truy vết payload: họ trường ảnh legacy 1 trường từng rơi về preparedReference chỉ chứa khung cuối, mảng images chuẩn bị hụt cũng lặng lẽ xuống legacy mỗi khung cuối; một số thẻ lưu ảnh ở field alias image/url/front/faceAvatar nên identity refs trống.
- Nay chuẩn hóa mọi field ảnh nhân vật, khớp tên kèm tuổi/tên file Excel có dấu-không dấu, log từng nhân vật ĐÃ GẮN/BỎ QUA kèm lý do. Họ legacy gộp anhcuoi + Avatar/Full vào REFERENCE SHEET có nhãn tên trong 1 trường ảnh; mảng hụt cũng chuyển sheet đủ ảnh, không gửi mỗi khung cuối.
- Cổng QC chặn cảnh nối tiếp có nhân vật nhưng không gắn được Avatar/Full trước khi tốn tiền tạo video.
- Kiểm chứng mock thẻ lưu field alias + cảnh golden nối tiếp payload nhiều ảnh, validate + update-compat PASS, render scope đủ 9 tab.

## v2.2.1 — Ảnh cũ tên có dấu khớp alias không dấu

- Lee báo ảnh nhân vật cũ tên có dấu (Bùi_Tịch_AvatarTre.jpg) không được nhận diện khi tool tìm tên chuẩn không dấu (Bui_Tich_Avatar.jpg), chỉ khung cuối được gửi, ảnh nhân vật bị bỏ qua làm mất nhất quán; thumbnail thẻ danh tính cũng trống.
- Nay mọi đối chiếu tên nhân vật/tên file Excel/cảnh qua khóa chuẩn hóa không dấu: Bùi_Tịch_AvatarTre.jpg = Bui_Tich_Avatar.jpg, Bùi_Tịch_FullTre.jpg = Bui_Tich_Full.jpg. Thẻ trùng có dấu/không dấu tự gộp giữ ảnh, nhập Excel tên file có dấu tự gắn đúng thẻ đã có ảnh, log ghi alias ảnh cũ -> tên chuẩn.
- Thumbnail thẻ danh tính tự lấy từ khung cuối/Avatar/Full đã có, không bắt lee tạo lại cảnh, không phải tải lại/đổi tên/tạo lại từ đầu.
- Kiểm chứng mock ảnh lưu tên có dấu được gắn Avatar+Full, gộp thẻ giữ ảnh, thumbnail từ ảnh cũ. Validate + update-compat PASS, render scope đủ 9 tab.

## v2.1.5 — Tên file Avatar/Full không dấu chuẩn

- Lee bổ sung: ảnh tham chiếu nhân vật Avatar và Full đều đặt tên file không dấu mới chuẩn, ví dụ Bui_Tich_Avatar.jpg, Bui_Tich_Full.jpg, Ba_Chu_Avatar.jpg, áp mọi nhân vật.
- Cảnh nối tiếp gửi anhcuoi_C{cảnh trước} kèm cả Avatar và Full của từng nhân vật trong cảnh, prompt gán đúng tên file không dấu từng ảnh: Avatar khóa danh tính khuôn mặt cận, Full khóa tóc/trang phục/vóc dáng, không ảnh nào bị nhầm thành khung đầu.
- Kiểm chứng mock tên file + ánh xạ prompt Bui_Tich_Avatar.jpg/Bui_Tich_Full.jpg/Ba_Chu_Avatar.jpg. Validate + update-compat PASS, render scope đủ 9 tab.

## v2.1.4 — Tham chiếu ảnh có tên: anhcuoi_C{cảnh trước} + tên nhân vật

- Lee tìm ra cách gửi khung cuối kèm ảnh tham chiếu nhân vật mà không rối: ảnh khung cuối đặt tên chuẩn theo cảnh, ví dụ anhcuoi_C5, prompt gán anhcuoi_C5 là ảnh đầu của Cảnh 6; ảnh nhân vật đặt tên không dấu của nhân vật, prompt gán đúng tên từng người.
- Cảnh nối tiếp phim nay gửi IMAGE 1 = anhcuoi_C{cảnh trước} khung đầu nguyên văn kèm Avatar/Full/kho nhân vật có tên (Bui_Tich, Ba_Chu...), prompt có câu ánh xạ tên từng ảnh: khung cuối là khung đầu, ảnh nhân vật chỉ khóa mặt/tóc/trang phục, không phải khung đầu/bố cục.
- Log ghi rõ tên ảnh và thứ tự payload để lee kiểm chứng. Tổng quát mọi cảnh/Phần.
- Kiểm chứng mock anhcuoi_C5 khung đầu Cảnh 6 + Bui_Tich/Ba_Chu, prompt một đoạn gán đúng tên. Validate + update-compat PASS, render scope đủ 9 tab.

## v2.1.0 — Khôi phục nút Tạo all ảnh nhân vật + Dừng nổi bật Tab 2

- Lee hỏi nút tạo all ảnh và Dừng đâu rồi. Kiểm tra: nút cũ nhãn "Tạo all nhân vật" chỉ ở thanh nổi góc dưới phải, nút Dừng bị disabled mờ khi chưa chạy, nút tạo Avatar+Full còn thiếu bị ẩn khi không còn nhân vật thiếu — lee không thấy là đúng.
- Nay Tab 2 có thanh công cụ nổi bật ngay đầu trang: ▶ Tạo all ảnh nhân vật, ⏹ Dừng, 🎨 Tạo Avatar + Full còn thiếu (kèm số lượng), ⏹ Dừng. Thanh nổi góc dưới phải giữ nguyên cùng các nút, luôn hiện mọi trạng thái, Dừng luôn bấm được (chưa chạy thì báo rõ).
- Regression validate v2.1.0: toolbar + floating đều đủ Tạo all/Dừng/tạo còn thiếu. Validate + update-compat PASS, render scope đủ 9 tab.

## v2.0.9 — Chỉ người thật mới là nhân vật, biến thể tuổi gộp thẻ gốc

- Lee bắt lỗi: dòng mục kỹ thuật trong Excel (Tuyến Truyện / Bối Cảnh, Intro & Hiện tại (Đêm mưa), Flashback (8 năm trước), Hầm ngầm & Giao đấu, Rạng sáng & Móc tập sau) bị đưa vào làm nhân vật nhất quán. Nay bộ nhận diện người thật loại mọi tiêu đề mục, tuyến truyện/bối cảnh, mốc thời gian, flashback, giao đấu, móc tập — tổng quát mọi Phần, không gán cố định theo tên.
- Thẻ rác đã lỡ tạo tự bị xóa khi mở Tab 2 / nhập Excel / tự điền hồ sơ, kèm gỡ khỏi ô tham chiếu cảnh.
- Biến thể tuổi như "Bùi Tịch trẻ" / "Bùi Tịch (20t)" không còn tạo thẻ mới: tự gộp vào thẻ Bùi Tịch gốc, ô tuổi trẻ giữ đúng tuổi cảnh, ảnh Avatar/Full đã có giữ nguyên không bị ghi đè, giọng trẻ lưu riêng.
- Kiểm chứng mock đúng 5 tên rác của lee bị xóa, Bùi Tịch trẻ gộp thẻ gốc giữ ảnh, Excel sheet không tạo thẻ rác/trùng. Validate + update-compat PASS, render scope đủ 9 tab.

## v2.0.7 — Chuẩn lâu dài: mọi nhân vật Excel vào Tab 2 nhất quán, full Avatar+Full

- Lee chốt bộ Excel chuẩn vàng dùng luôn cho mọi Phần/tập: tổng all tập phim, mọi nhân vật xuất hiện đều gán vào Tạo nhân vật nhất quán Tab 2 — chính, team, phe đối lập, vệ tinh và nhân vật phụ đều full hồ sơ giới tính/tuổi/cá tính/khóa giọng/prompt Avatar/prompt Full Ba Góc, đỡ sai nhất quán nhất.
- Import storyboard tự tạo/gán thẻ cho mọi nhân vật trong sheet + người nói/tham chiếu cảnh, suy phe từ trạng thái/vai trò, tự điền phần còn thiếu từ anchor + ngữ cảnh.
- Nút "Tạo Avatar + Full còn thiếu (mọi nhân vật)" ở kho Tab 2 và bảng QC Tab 3: tạo tuần tự Avatar rồi Full cho từng người còn thiếu, tiến độ + Dừng, bỏ qua người đã đủ, lưu Tab 2 và gắn mọi cảnh xuất hiện.
- Kiểm chứng mock chính/đối lập/phụ đều full hồ sơ, đếm thiếu Avatar/Full đúng mọi phe. Validate + update-compat PASS, render scope đủ 9 tab.

## v2.0.6 — Excel nhân vật phụ cột G–K tự gán thẻ

- Lee thêm prompt nhân vật phụ vào Excel hoàn chỉnh: sheet Nhan_Vat_Ky_Thuat cột G–K Giới Tính / Tuổi / Cá Tính / Prompt Avatar / Prompt Full Ba Góc. Tool import storyboard chuẩn vàng đọc các cột này theo tiêu đề, tổng quát mọi Phần, tự tạo/gán thẻ nhân vật còn thiếu đúng giới tính, tuổi, cá tính và prompt Avatar/Full nguyên văn từ Excel.
- Xuất Excel chuẩn vàng cũng ghi lại cột G–K để lee sửa rồi tải lên lại, vòng lặp khép kín.
- Kiểm chứng mock nhân vật Phần 2 mới (Ông Trần Hải, Cô Đỗ Mai): tự gán đúng giới tính/tuổi/cá tính/prompt. Validate + update-compat PASS, render scope đủ 9 tab.

## v2.0.5 — Nhân vật phụ tự điền hồ sơ + tạo avatar còn thiếu (tổng quát mọi Phần)

- Lee: nhân vật phụ từ storyboard chưa có giới tính, prompt Avatar hay prompt Full, không có điểm nào để tool tạo. Nay hệ thống TỔNG QUÁT mọi Phần: bất kỳ nhân vật phụ nào từ storyboard/kịch bản cũng tự suy giới tính, tuổi, cá tính, khóa giọng, prompt Avatar và Full 3 góc từ sheet nhân vật (vai trò, anchor ngoại hình, ghi chú) + ngữ cảnh cảnh/thoại — không gán cố định theo tên, Phần sau dàn phụ mới vẫn tự điền.
- Sửa parser sheet nhân vật: hàng nhân vật phụ anchor nằm cột Mô Tả Tạo Hình được đọc đúng kèm vai trò/ghi chú, anchor chuẩn vàng gắn nguyên văn vào prompt Avatar/Full.
- Kho nhân vật phụ Tab 2 hiện giới tính/tuổi + dấu prompt Avatar/Full đã tự điền, nút "Tạo avatar nhân vật phụ còn thiếu" tạo tuần tự, tiến độ + Dừng, bỏ qua người đã có avatar, lưu kho và gắn mọi cảnh xuất hiện. Bảng QC Tab 3 cũng báo nhân vật phụ chưa có avatar kèm nút tạo ngay.
- Kiểm chứng mock fixture Bà Chu/Chu Linh/Mã Tam/Lão Ngô (chỉ là dữ liệu test): tự điền đúng giới tính/tuổi/cá tính/khóa giọng/prompt Avatar+Full mặt riêng, missing avatar đếm đúng và bỏ qua người đã có. Validate + update-compat PASS, render scope đủ 9 tab.

## v2.0.4 — Storyboard chuẩn vàng Excel/CSV (bộ 63 cảnh của lee)

- Lee gửi bộ prompt chuẩn Tham_Tu_Bui_Tich_Tap_1_Prompts.xlsx: 3 sheet Tong_Quan_Dashboard, Phan_Canh_63_Prompts (63 cảnh, 13 cột), Nhan_Vat_Ky_Thuat (ngoại hình + khóa giọng). Đây là chuẩn phân tích/viết kịch bản của tool.
- LÀM PHIM Tab 3 bước 5 thêm: Nhập storyboard chuẩn vàng (Excel/CSV), Xuất Excel chuẩn vàng 3 sheet, Xuất CSV chuẩn vàng 13 cột. Nhập qua cổng preflight trước, đạt mới nạp, lỗi thì phân cảnh cũ giữ nguyên.
- Giữ nguyên văn prompt tiếng Anh 1 dòng, thoại gốc, người nói, SFX/Score, voice anchor từng nhân vật; tạo video dùng đúng golden prompt nguyên văn (cảnh nối tiếp thêm câu bắt đầu đúng khung đầu IMAGE 1). Cảnh đặc tả đạo cụ/bối cảnh không bị QC chặn oan; nhân vật chính thiếu ảnh tham chiếu vẫn chặn đúng để tránh tốn tiền sai mặt.
- Protocol phân tích thêm STEP 19 GOLDEN STORYBOARD FORMAT: AI phân tích tập sau ra đúng cấu trúc 13 cột chuẩn vàng.
- Kiểm chứng file thật của lee: parse 3 sheet, nạp 63 cảnh, preflight đạt, 8 voice anchor, cảnh 6 Bà Chu đúng thoại/người nói. Mock validate: 63 cảnh import/preflight/exact prompt/voice/CSV+XLSX roundtrip/QC, validate + update-compat PASS, render scope đủ 9 tab.

## v2.0.3 — Cổng kiểm tra phân tích trước khi nạp vào tool (preflight)

- Lee gửi CSV thật: lời dẫn giới thiệu bị lặp tới cảnh 5/8/11, cảnh 4 "Bùi Tịch: Đêm Đi Lạc", cảnh 12 tiêu đề thành thoại, nhiều placeholder [Nhạc / lời đoạn này]. Lee yêu cầu nhận bản phân tích, kiểm tra trước, chưa đạt thì sửa hoàn hảo rồi mới đưa vào tool.
- Nay phân tích AI chỉ là bản ứng viên: cổng preflight kiểm tra + tự sửa trước khi nạp cảnh/prompt — lời dẫn chỉ ở 3 cảnh intro, gỡ lặp sau intro; tiêu đề/thẻ tiêu đề không bao giờ là thoại/người nói; placeholder gỡ thành [Không thoại]; thoại trùng gỡ; nhân vật phụ tên riêng; thoại phải nguyên văn kịch bản và đúng người nói; số cảnh/thời lượng đúng lưới; giao đấu đủ hai phía; khóa giọng cố định; prompt một đoạn liền mạch 0 xuống dòng.
- Báo cáo preflight hiện đạt/đã tự sửa/chặn. Chỉ bản đã sửa hoàn hảo mới nạp vào tool; không sửa được thì AI thử lại tối đa 2 lần kèm lỗi cụ thể, vẫn không đạt thì phân cảnh cũ giữ nguyên, không nạp bản lỗi.
- Kiểm chứng mock đúng mẫu CSV lee gửi (15 cảnh): preflight sửa hết, cảnh 4-13 thành [Không thoại], cảnh 14 Bà Chu, cảnh 15 Bùi Tịch đúng người nói, placeholder sạch, lời dẫn không lặp; thoại bịa bị chặn. Validate + update-compat PASS, render scope đủ 9 tab.

## v2.0.2 — Cổng QC tự sửa cảnh bị chặn thay vì chặn lee

- Lee QC thật 55/63, chặn 8 cảnh: #1-3 giới thiệu thiếu khóa giọng Người dẫn chuyện/lệnh im lặng, #47/#49/#50/#51 giao đấu chưa rõ hai phía, #54 Tạ Vô Cửu thiếu sẹo + mặt nạ. Nay QC tự sửa cả ba loại, chỉ chặn khi thật sự không sửa được.
- Cảnh giới thiệu/thoại thiếu khóa giọng: tool tự chèn cụm khóa giọng cố định gắn tên không dấu (Nguoi Dan Chuyen...) + lệnh im lặng cho người không nói + consistent vocal timbre vào prompt, ghi chú gom nhóm.
- Giao đấu: tool suy hai phía từ nhân vật trong cảnh, cảnh kề, kịch bản gốc và roster phe đối lập (vd Bùi Tịch vs Mã Tam/Tạ Vô Cửu), gán tên+tuổi, tự bổ sung beat đánh-đỡ-phản đòn và kết quả ai thắng/khống chế, ghi chú "tự suy hai phía giao đấu".
- Dấu ấn chuẩn theo tên: Tạ Vô Cửu chỉ sẹo chéo má trái (không mặt nạ — chữ "mặt nạ" trong mô tả phe Bạch Diện Hội không còn gán nhầm), Thẩm Vô Ưu mặt nạ trắng, Đường Minh Dạ mặt nạ đen nửa mặt, Bùi Tịch chấm đỏ. Thiếu dấu ấn QC tự chèn khóa vào prompt.
- Kiểm chứng mock đúng mẫu 8 cảnh lee báo (3 intro + 4 giao đấu + cảnh 54): QC tự sửa hết, không cảnh nào bị chặn; validate + update-compat PASS, render scope đủ 9 tab.

## v2.0.1 — Thẻ tiêu đề sau đoạn dẫn: Thám Tử Bùi Tịch | Tập 1 - Đêm Đi Lạc

- Lee chốt: dẫn truyện xong mới hiện thẻ "Thám Tử Bùi Tịch | Tập 1 - Đêm Đi Lạc" rồi bắt đầu vào phim. Thẻ tiêu đề tự biên tập chuyển từ 3 giây cuối đoạn giới thiệu sang ngay sau khi đoạn dẫn kết thúc (intro 30s thì thẻ 30-33s, phủ đầu cảnh phim, phụ đề thoại cảnh 1 lùi sau thẻ).
- Định dạng thẻ chuẩn hoá mọi tập: "Series | Tập X - Tên tập", tự đọc tên series/số tập/tên tập từ tiêu đề dự án hoặc dòng đầu kịch bản (kể cả viết "Thám Tử Bùi Tịch Tập 1 - Đêm Đi Lạc" không dấu gạch đứng).
- Tập 2 trở đi: thẻ "Tập tiếp theo... Tập X" 0-3s, rồi thẻ "Thám Tử Bùi Tịch | Tập X - Tên tập" 3-6s, rồi vào phim. Cổng QC kiểm tra thẻ đúng định dạng sau đoạn dẫn.
- Kiểm chứng mock: tập 1 thẻ đúng nguyên văn ở 30-33s sau 3 cảnh dẫn, tập 2 hai thẻ nối tiếp 0-3s/3-6s đúng định dạng; validate + update-compat PASS, render scope đủ 9 tab.

## v2.0.0 — Khóa giọng cố định từng nhân vật

- Lee chốt cấu trúc câu lệnh chuẩn: không ghi chung chung male voice/female voice (mỗi cảnh AI random giọng khác), khóa chặt 3 yếu tố Giới tính + Độ tuổi/Âm sắc + Tông giọng/Nhịp độ, gán thẳng vào tên không dấu, nguyên văn mọi cảnh. Bùi Tịch: Bui Tich (speaking in a deep, warm, slightly raspy young male baritone voice, calm and measured pace). Diệp Thanh Yến: Diep Thanh Yen (speaking in a soft, clear, gentle young female alto voice, tender and natural pace).
- Mọi nhân vật chính, phe đối lập, vệ tinh, kho nhân vật phụ và Người dẫn chuyện có hồ sơ giọng riêng biệt, tự gán khác nhau, lưu trong thẻ nhân vật (ô 🎙 Khóa giọng cố định, lee sửa được), nhân vật phụ vào kho tự có giọng.
- Cảnh hai người thoại viết liền một dòng: mô tả giọng gắn tên → lời thoại nguyên văn → lệnh im lặng cho người không nói (đóng miệng, im lặng hoàn toàn) để không nhầm giọng sang miệng người kia; kết consistent vocal timbre throughout, natural lip-syncing, cinematic lighting. Cảnh một người nói bê nguyên cụm giọng cũ sang, không đổi một từ.
- Protocol phân tích thêm STEP 11B VOICE LOCK; cổng QC kiểm tra cụm khóa giọng nguyên văn gắn tên không dấu + lệnh im lặng trước khi tạo video.
- Kiểm chứng mock: cảnh Bùi Tịch + Thanh Yến cùng thoại chứa đúng hai cụm giọng lee chốt, thoại nguyên văn, lệnh im lặng, một dòng; cảnh sau bê nguyên cụm giọng Bùi Tịch; validate + update-compat PASS, render scope đủ 9 tab.

## v1.9.6 — Khối Quy ước không bao giờ là thoại

- Lee phát hiện ô thoại hiện nguyên khối "Quy ước: cổ phong điện ảnh Trung Hoa, người thật, 16:9... Thoại giữ nguyên văn. Mỗi đoạn là một cảnh..." thay vì lời nhân vật. Đây là chỉ dẫn phong cách ở đầu kịch bản, không phải thoại.
- Tool nhận diện khối Quy ước/chỉ dẫn phong cách và không bao giờ gán vào lyricSegment/dialogue/subtitle; merge kết quả phân tích chỉ nhận trường thoại thật, protocol thêm STEP 16 bắt AI không chép quy ước vào ô thoại.
- Cảnh cũ đã dính quy ước tự làm sạch khi mở tool/QC và khôi phục thoại thật nguyên văn từ kịch bản (vd Bà Chu: "Đại nhân, con gái tôi mất tích ba hôm rồi!"); ô thoại chỉ hiện lời nhân vật, cảnh không thoại hiện [Không thoại].
- Cổng QC chặn cảnh ô thoại còn chứa quy ước hoặc chưa khôi phục được thoại thật.
- Kiểm chứng mock đúng nguyên văn khối quy ước lee gửi: nhận diện, gỡ khỏi trường thoại, giữ dòng thoại thật khi dính liền, cảnh cũ khôi phục Bà Chu, QC chặn khi không khôi phục được; validate + update-compat PASS, render scope đủ 9 tab.

## v1.9.4 — Nhân vật phụ phải có tên riêng (Bà Chu, mẹ của Chu Linh)

- Lee chỉ rõ sai sót: thoại ghi "Mẹ:" không rõ mẹ của ai. Nay mọi nhân vật phụ có thoại/có tên đều được đặt tên riêng hợp thời/vai/thân phận (vd Bà Chu), vai chỉ là mô tả sau tên: Bà Chu (mẹ của Chu Linh, thiếu nữ mất tích). Không còn nhãn chung chung Mẹ/Bà lão/Người phụ nữ/Thiếu nữ/Sát thủ làm tên nhân vật hay người nói.
- Kho nhân vật phụ cũ "Mẹ" tự đổi tên thành Bà Chu, giữ nguyên ảnh chụp kho và prompt chi tiết; thoại, phụ đề, prompt cảnh và prompt video (Ba Chu không dấu) tự đổi sang tên riêng. Kịch bản gốc ghi "Mẹ:" vẫn đọc đúng nhờ alias.
- Protocol phân tích (STEP 12/STEP 9) bắt AI đặt tên riêng cho nhân vật phụ ngay từ đầu; cổng QC chặn người nói còn là nhãn vai chung chung.
- Tham chiếu cảnh chỉ gồm nhân vật thật sự xuất hiện trong cảnh đó, không liệt kê cả roster 12 người ở mọi cảnh (cột Nhân vật (Ref) trong CSV và ảnh tham chiếu gửi tạo video đều theo cảnh).
- Kiểm chứng mock: Mẹ -> Bà Chu khắp nơi, ảnh kho giữ nguyên, Hành Chu không xuất hiện bị lọc khỏi refs cảnh 1; validate + update-compat PASS.

## v1.9.3 — Công thức prompt ảnh tĩnh và video động của lee

- Ảnh tĩnh: Chủ thể & trang phục → Tư thế/Biểu cảm → Bối cảnh → Góc máy & Bố cục → Ánh sáng & Màu sắc/Phong cách. Mọi prompt tạo ảnh (Avatar, Full, thumbnail, workflow) tự sắp xếp theo công thức này tại chốt chặn cuối, một đoạn liền mạch, giữ tham chiếu và tên không dấu.
- Video động: Chủ thể → Hành động/Lời thoại (kèm lệnh dừng: nói một lần, đóng miệng, dừng nói, giữ biểu cảm) → Biểu cảm/Chi tiết phụ → Chuyển động camera → Ánh sáng & Phong cách. Prompt gửi API thêm câu thời gian/chuyển động liên tục phủ toàn bộ clip, hành động phát triển và lắng xuống tự nhiên ở cuối, một cảnh quay liên kết duy nhất, không đứng hình, không tự bịa cảnh mới/cut.
- Protocol phân tích phim (STEP 15) và MV ghi rõ cả hai công thức; cổng QC kiểm tra thứ tự video và hiển thị cả hai công thức; log tạo ảnh/video xác nhận công thức đã áp.
- Kiểm chứng mock: prompt ảnh lộn xộn tự sắp xếp chủ thể < tư thế < bối cảnh < bố cục < ánh sáng < Negative; video camera trước ánh sáng, có câu chống đứng hình/tự bịa cảnh trước Negative, giữ nguyên văn thoại; validate + update-compat PASS.

## v1.9.2 — Công thức thứ tự prompt: Chủ thể → Hành động/Thoại → Biểu cảm/chi tiết phụ → Góc máy & Ánh sáng

- Lee giải thích cơ chế parser: một đoạn văn xuôi liền mạch được hiểu là một cảnh quay liên kết chặt chẽ; ý tách riêng dễ bị hiểu thành cảnh mới (cut) hoặc bị cắt bỏ.
- Mọi prompt video gửi API (phim, MV, workflow, thumbnail, mọi lần retry, kể cả extraPayload) nay tự sắp xếp lại theo công thức ưu tiên: Chủ thể đầu đoạn (tên không dấu + mô tả trang phục ngắn), Hành động/Lời thoại ngay sau (thoại nguyên văn saying ONLY once), Biểu cảm/chi tiết phụ (khẩu hình, chớp mắt, thở, đạo cụ, bối cảnh, ambience), Góc máy & Ánh sáng cuối đoạn; Negative luôn cuối cùng. Giữ nguyên ảnh tham chiếu, tên không dấu, thoại nguyên văn, một đoạn liền mạch 0 xuống dòng; câu beat mốc giây giữ nguyên thứ tự thời gian.
- Prompt thoại phim theo đúng thứ tự: người nói → thoại → lip-sync/bối cảnh/ambience → ánh sáng cuối. Cổng QC thêm mục kiểm tra thứ tự prompt, tự sắp xếp lại visualPrompt/motionPrompt. Protocol phân tích phim thêm STEP 15, phân tích MV thêm quy tắc thứ tự prompt.
- Kiểm chứng mock: prompt lộn xộn (ánh sáng/camera trước thoại) tự sắp xếp đúng chỉ số thứ tự chủ thể < thoại < biểu cảm < ánh sáng/camera < Negative, giữ nguyên văn thoại Mẹ, beat 0-3s/3-7s/7-10s không đảo; validate + update-compat PASS.

## v1.9.1 — Prompt video một đoạn liền mạch, 0 xuống dòng

- Lee chỉ rõ quy tắc API: xuống dòng trong prompt sẽ bị tách thành cảnh riêng, prompt bắt buộc viết liền mạch một đoạn.
- Mọi prompt video gửi API (phim, MV, workflow, thumbnail, mọi lần retry, kể cả extraPayload) đều qua chốt chặn cuối ép về một đoạn duy nhất: bỏ mọi ký tự xuống dòng, bullet/heading tách đoạn, khoảng trắng thừa; thoại trong ngoặc kép giữ nguyên văn. Hiển thị giao diện vẫn tự wrap.
- Cổng QC phim thêm mục "prompt một đoạn liền mạch, 0 xuống dòng", tự ép visualPrompt/motionPrompt về một dòng trước khi tạo; protocol phân tích thêm STEP 14 bắt AI viết prompt một đoạn. Log tạo video xác nhận 0 ký tự xuống dòng.
- Kiểm chứng mock: prompt nhiều dòng + heading + bullet ép thành một dòng, giữ nguyên văn thoại Mẹ, clean/minimal/dialogue prompt đều 0 xuống dòng; validate + update-compat PASS.

## v1.8.9 — Thoại cân bằng 1 ảnh người nói (nhất quán + tiếng nói)

- Lee lo thoại ưu tiên bỏ tham chiếu thì mất nhất quán. Nay 3 chế độ ở bảng QC: Thoại ưu tiên không tham chiếu (0 ảnh, tiếng nói chắc nhất), Cân bằng 1 ảnh người nói (mặc định), Khóa mặt đầy đủ (Full/khung cuối/nhiều ảnh, nhất quán mạnh nhất nhưng rủi ro mất tiếng nói).
- Cân bằng gửi đúng 1 avatar cận mặt hoặc ảnh kho của người nói, không Full sheet/khung cuối/nhiều ảnh, prompt tiếng Việt đơn giản thoại đầu, payload tối thiểu; đúng người nói vẫn được giữ (Mẹ nói, Bùi Tịch nghe).
- QC/log giải thích đánh đổi; API từ chối audio kèm ảnh thì ghi chú chuyển Thoại ưu tiên cho cảnh đó.
- Kiểm chứng mock payload: priority 0 ảnh, balanced đúng 1 avatar Mẹ, lock đầy đủ; validate + update-compat PASS.

## v1.8.8 — Sửa gán sai người nói (Mẹ nói, Bùi Tịch nghe)

- Lee thật cảnh 2: thoại rõ, khẩu miệng chuẩn nhưng Bùi Tịch nói câu của Mẹ "Đại nhân, con gái tôi mất tích ba hôm rồi!" vì dialogueSpeaker cũ lưu sai thắng ghi chú tường minh trong kịch bản.
- Ghi chú người nói tường minh trong kịch bản/thoại ("Mẹ: ...") nay thắng dialogueSpeaker cũ và nhân vật chính đứng đầu cảnh; nhân vật phụ trong kho được giữ làm người nói.
- Prompt thoại bắt đầu bằng mô tả ngắn của đúng người nói (Mẹ 45 tuổi, trang phục tươm tất), camera trung cận mặt người nói; Bùi Tịch ghi riêng là người nghe không nói câu này, phản ứng vi biểu cảm, chấm đỏ giữa trán.
- Cổng QC kiểm tra prompt đúng người nói, tự sửa dialogueSpeaker theo ghi chú tường minh; bỏ log mẫu tóc/2K không liên quan ở cảnh thoại phim.
- Kiểm chứng fixture đúng cảnh 2 trong validate: parse ra Mẹ dù dialogueSpeaker cũ là Bùi Tịch, prompt bắt đầu bằng Mẹ. Validate + update-compat PASS.

## v1.8.6 — Sửa video phim không nói thoại

- Nguyên nhân: prompt cảnh phim vẫn còn lệnh mâu thuẫn "no lip-sync" từ khóa diễn xuất MV, prompt gửi model còn dài và payload chưa gửi cờ âm thanh; nhạc/SFX trong cùng prompt tranh với giọng nói.
- Cảnh có thoại nay dùng prompt ngắn tối đa khoảng 1100 ký tự, bắt đầu bằng câu lệnh tiếng Việt đơn giản: người nói nói to rõ nguyên văn, camera trung cận thấy rõ miệng, khẩu hình khớp từng chữ, giọng là âm thanh chính, chỉ ambience rất nhỏ, không nhạc nền trong clip (nhạc tự tạo khi biên tập).
- Payload cảnh thoại gửi enable_audio/generate_audio/with_audio=true; API từ chối cờ lạ ở validation thì ghi nhớ không hỗ trợ, QC cảnh báo test thoại 1 cảnh và tự gửi lại một lần không cờ, không tạo trùng task.
- Kiểm chứng mock: prompt mẫu Mẹ thoại đầu, payload có cờ âm thanh, fallback cờ lạ, validate + update-compat PASS.

## v1.8.5 — Sửa màn đen Tab phim (hồi quy v1.8.4)

- Nguyên nhân: khối thanh nhảy nhanh 4 mục bị chèn nhầm vào `renderVideo` và thiếu dấu đóng ngoặc, nuốt `renderSong`/`renderFilmChar` vào trong hàm đó nên LÀM PHIM Tab 3 không render được, hiện panel "Giao diện chưa nạp được nội dung". Dữ liệu dự án không mất.
- Chuyển thanh nhảy nhanh về đúng `renderSong` (chỉ hiện ở chế độ phim), khôi phục `renderVideo`.
- Thêm kiểm tra hồi quy vào `scripts/validate.mjs`: hàm render cấp cao nhất phải ở scope toàn cục, bị lồng nhầm là validate fail trước phát hành.
- Kiểm chứng: jsdom mở toàn bộ build với dự án phim 60 cảnh + nhân vật + kho phụ, Tab phim hiện đủ QC và thanh nhảy nhanh, cả 9 tab render không lỗi.

# MV Whisk Studio v1.8.4 — Thanh nhảy nhanh gọn góc + prompt video thoại nằm đầu (dialogue-first)

- **Thanh trạng thái thu gọn góc + nhảy nhanh 4 mục (LÀM PHIM Tab 3)**: bỏ stepper/summarybar dài, thay bằng pill nổi nhỏ góc dưới trái luôn hiện số video/điều kiện và 4 nút **1 Kịch bản · 2 Nhân vật · 3 Cài đặt · 4 Tạo video** — bấm là cuộn mượt tới đúng mục (1. Kịch bản & thông tin tập phim, 2. Nhân vật phim, 3. Cài đặt phân tích, 4. Tạo video từng cảnh), mục đang xem tự sáng vàng. Không còn lăn chuột dài.
- **Nguyên nhân video không tiếng nói/không nhạc**: prompt gửi model quá dài, thoại + nhạc chôn giữa/cuối các khóa nên model bỏ qua (prompt đơn giản "nói xin chào" thì nói ngay). Nay prompt phim **bắt đầu bằng khối AUDIO FIRST**: người nói + nguyên văn thoại tiếng Việt trong ngoặc kép + speaks aloud/clear voice/exact lip-sync + mốc giây, rồi MUSIC + SFX, sau đó mới tới hình ảnh rút gọn; cuối prompt nhắc lại ngắn AUDIO REMINDER. Khóa mặt chèn sau VISUAL:, không đẩy thoại xuống.
- **Prompt ngắn hơn hẳn**: bỏ khối trang phục/đạo diễn/2K lặp lại khi gửi model phim (ảnh tham chiếu gánh chi tiết), beat cắt khóa dài, trần prompt lần đầu 1900 ký tự thay vì 3300. Mọi lần retry/rút gọn/dịch tối giản đều giữ nguyên khối thoại ở đầu.
- **Cổng QC** thêm mục thoại nằm đầu prompt video (dialogue-first). Nhạc nền tự tạo khi Tự biên tập vẫn là bảo hiểm xuất phim có nhạc.

# MV Whisk Studio v1.8.3 — QC tự suy người nói từ ngữ cảnh + chọn người nói một chạm

- **Hết chặn cảnh #31 kiểu thoại chưa rõ người nói**: thoại không ghi tên thì tool tự suy người nói từ nguyên văn thoại trong kịch bản gốc (tên + động từ nói/hỏi/đáp đứng trước), phân công nhiệm vụ, động từ nói trong prompt, nhân vật được camera lấy nét mặt/miệng, và lượt đối thoại cảnh kề. Đủ tin cậy thì tự gán kèm ghi chú QC "tự gán người nói: Tên (suy từ kịch bản)" thay vì chặn.
- Chỉ chặn khi **không có ứng viên nào** đủ tin cậy. Khi đó thẻ cảnh và bảng QC hiện **nút chọn người nói một chạm** theo từng nhân vật trong cảnh; bấm là gán ngay, QC tự kiểm tra lại, không cần phân tích lại.

# MV Whisk Studio v1.8.2 — Prompt nhân vật phụ chuẩn điện ảnh ngang nhân vật chính

- **Nhân vật phụ hết thô cứng kiểu AI**: nhân vật phụ xuất hiện lần đầu / vào Kho nhân vật phụ được tool tự viết prompt danh tính đầy đủ chi tiết — tên, tuổi ước tính, giới tính, hình học khuôn mặt riêng không giống dàn chính/phe đối lập, kiểu tóc, da thật có lỗ chân lông và nếp tuổi, biểu cảm/thần thái hợp đúng thời điểm kịch bản, vóc dáng/tư thế, trang phục tươm tất đàng hoàng hợp vai trò/thân phận/thời tiết/bối cảnh với chất vải thật, đạo cụ có lý do và tay chạm thật, cá tính rõ ràng.
- **Diễn xuất thật**: chớp mắt, thở, chuyển trọng lượng, vi biểu cảm phản ứng người đối diện, tóc/vải chuyển động theo gió và cơ thể; negative cấm mặt búp bê, da nhựa, mannequin cứng, mặt phụ generic, nhìn là biết AI.
- **AI phân tích cũng phải viết**: protocol đạo diễn thêm STEP 12 bắt AI viết prompt chi tiết cho mọi nhân vật phụ có tên/có thoại ngay trong prompt cảnh và lặp nguyên văn ở cảnh/tập sau trong Phần; thiếu thì tool tự suy template giàu chi tiết từ ngữ cảnh kịch bản (vd Mẹ 45 tuổi, mẹ của thiếu nữ mất tích, áo nâu mận tươm tất, gấu áo sẫm mưa đêm, khăn tay nắm hai tay).
- **Lưu kho + dùng lại mọi cảnh**: prompt chi tiết lưu trong Kho nhân vật phụ, tự gắn vào Avatar/Full và mọi cảnh sau; nhân vật phụ cũ prompt thô tự được nâng cấp. Cổng QC kiểm tra mục nhân vật phụ prompt chi tiết chuẩn điện ảnh, thiếu thì tự sửa trước khi tạo video.
- Tab 2 kho nhân vật phụ hiện dấu ✓ Prompt chi tiết chuẩn điện ảnh đã tự viết.

# MV Whisk Studio v1.8.1 — Xuất phụ đề .srt tải về PC

- Nút **⬇ Xuất SRT** ở **LÀM PHIM Tab 3** (cạnh Tự biên tập phim) và trong **editor tự biên tập** (cạnh Xuất video).
- File .srt UTF-8 (BOM), đúng mốc thời gian từng cảnh/thoại, kèm người nói và thẻ tiêu đề tập, tên file theo tên tập, định dạng timestamp chuẩn `HH:MM:SS,mmm --> HH:MM:SS,mmm`.

# MV Whisk Studio v1.8.0 — Nhạc nền tự tạo + Kho nhân vật phụ theo Phần + QC hết chặn nguyên văn thoại

- **Nhạc nền thật khi xuất phim**: tool tự render nhạc cổ phong procedural (tiêu/cổ cầm ngũ cung Rê thứ 72 BPM, không file ngoài/không bản quyền) theo mood mở đầu bí ẩn/điều tra/hành động/cảm xúc/kết, liên tục xuyên cảnh, duck -12dB dưới thoại, gắn làm nhạc chính khi Tự biên tập. Tiếng thoại/SFX của clip cảnh được giữ bằng lớp audio từng cảnh khi xuất. Lee thay MP3 riêng được; QC/báo cáo tự biên tập xác nhận nhạc nền có mặt.
- **Kho nhân vật phụ theo Phần**: nhân vật phụ xuất hiện lần đầu (vd Mẹ) tự được đặt tên, vào kho của Phần hiện tại, tạo xong cảnh đầu tool tự chụp khung cảnh làm tham chiếu; cảnh/tập sau trong Phần tự gắn ảnh kho + khóa nhất quán vào prompt. Tab 2 có danh sách kho, đổi Phần hiện tại và nút xóa kho có xác nhận (chỉ xóa nhân vật phụ của Phần, team chính/phe đối lập giữ nguyên) để sang Phần 2 chụp dàn phụ mới.
- **QC hết chặn oan nguyên văn thoại**: thoại tồn tại ở bất kỳ trường nào (lyricSegment/dialogue/dialogueText/scriptLine...) thì QC tự chèn nguyên văn + người nói + mốc giây + khẩu hình vào prompt cảnh thay vì chặn; chỉ chặn khi không tìm thấy thoại ở đâu. Sửa lỗi thật đạt 50/60, chặn 10 cảnh thiếu nguyên văn.
- **Giao đấu suy hai phía rộng hơn**: đọc mọi trường cảnh + roster + kho nhân vật phụ, kể cả đối thủ generic sát thủ/thổ phỉ/quan binh, tự gán tham chiếu và ghi tên hai phía (cảnh #32).

# MV Whisk Studio v1.7.5 — Cổng QC hết chặn oan thoại/giao đấu

- **Suy người nói mọi định dạng**: `Tên: "..."`, `Tên (28 tuổi): "..."`, nhiều dòng nhiều người nói, `"..." — Tên`, `Tên nói: ...`, trường dialogueSpeaker, "Tên speaks/nói" trong prompt/phân công, tên ngắn (Hành Chu, Thanh Yến) và cảnh chỉ một nhân vật. Tool tự gán người nói + bổ sung DIALOGUE LOCK nguyên văn/mốc giây/khẩu hình vào prompt thay vì chặn.
- **Suy hai phía giao đấu** từ nhân vật trong cảnh + tên roster (kể cả tên ngắn) trong hành động/phân công/thoại; tự gán ảnh tham chiếu cho phía giao đấu suy ra và ghi tên hai phía vào prompt.
- Chỉ còn chặn khi **thật sự mơ hồ**: nhiều nhân vật mà không đâu ghi ai nói, hoặc giao đấu không suy ra được đủ hai phía có tên. Sửa lỗi thật QC đạt 25/60, chặn oan 35 cảnh "thoại chưa rõ người nói".

# MV Whisk Studio v1.7.4 — Giao đấu chi tiết + chân thật vật lý

- **COMBAT CHOREOGRAPHY LOCK**: cảnh giao đấu ghi rõ ai đấu với ai (tên+tuổi), vũ khí từng người, khoảng cách/vị trí khung hình, beat theo giây 0-2 thế đứng, 2-4 đòn đầu, 4-6 đỡ/né, 6-8 phản đòn ai chiếm ưu thế, 8-10 kết quả ai thắng/khống chế/bắt sống/thoát/cliffhanger; camera wide/medium đọc rõ ai đánh ai, tiếp xúc vật lý thật, SFX va chạm đồng bộ từng đòn, thoại trong lúc đấu giữ nguyên văn.
- **PHYSICAL REALISM LOCK**: mọi hành động/vật thể thật, có nguyên nhân và quỹ đạo nhìn thấy được, đủ chậm để đọc. Lá rơi phải thấy tách cành, lượn rơi vài giây trong khung rồi tay mới đưa lên hứng, không biến ra trong tay, không hiệu ứng ảo; ngoại lệ duy nhất chấm đỏ Bùi Tịch sáng nhẹ.
- **Cổng QC**: cảnh giao đấu thiếu đối thủ hoặc thiếu beat/kết quả thì tự sửa prompt, không rõ hai phía giao đấu thì chặn tạo; cảnh lá rơi thiếu quỹ đạo bị chặn/bổ sung trước khi tốn tiền tạo video.

# MV Whisk Studio v1.7.3 — Cổng QC bắt buộc trước khi tạo video phim

- **Bảng QC tổng kết ở bước 4**: đạt/thiếu bao nhiêu cảnh, ước tính số cảnh sẽ tạo, liệt kê cảnh bị chặn kèm lý do rõ ràng trước khi lee bấm tạo video.
- **Checklist từng cảnh**: nhân vật+tuổi+ảnh tham chiếu, dấu ấn riêng (chấm đỏ/sẹo/mặt nạ), trang phục/dây chuyền đúng người, thoại nguyên văn+người nói+khẩu hình, nhạc nền+sound effect+liên tục âm thanh, cảnh nối tiếp khung cuối, eyeline/phản ứng, đạo cụ vật lý, người nền vừa, camera không lặp, thoại vừa 10s, phe đối lập nhất quán.
- Cảnh thiếu tool **tự sửa prompt** trước; không sửa được (thiếu ảnh tham chiếu, thoại quá dài, chưa rõ nhân vật/người nói, camera lặp) thì **chặn tạo cảnh đó**, báo rõ lý do. **Tạo all không chạy qua cảnh lỗi**, chỉ tạo cảnh đạt chuẩn.

# MV Whisk Studio v1.7.2 — Thiết kế âm thanh phim + khóa thoại + chấm đỏ Bùi Tịch

- **SOUND DESIGN LOCK từng cảnh phim**: nhạc theo cung bậc tập (mở đầu bí ẩn du dương tiêu + cổ cầm, điều tra căng thẳng, hành động trống + nhị, cảm xúc ấm, kết móc tập sau), cùng tông Rê thứ ngũ cung và tempo nền 72 BPM xuyên tập; cảnh nối tiếp giữ nguyên giường nhạc không khởi động lại, không lệch pha; cảnh độc lập crossfade 0,75s.
- **SFX theo mốc giây** trong clip 10s: mưa, bước chân, cửa, đao/kiếm, chuông giác quan thứ 6 đúng lúc chấm đỏ Bùi Tịch sáng. Cân bằng thoại 0dB > SFX -6dB > nhạc -18dB, nhạc **duck -12dB** dưới thoại.
- **DIALOGUE LOCK**: prompt cảnh có thoại ghi rõ người nói + nguyên văn thoại + mốc giây nói + khẩu hình khớp tiếng Việt + phản ứng người nghe, không nói chồng nhau; QC tự bổ sung nếu prompt thiếu thoại, thoại dài chia cảnh nối tiếp giữ nguyên câu. Phụ đề tự biên tập lấy đúng thoại này.
- **Chấm đỏ Bùi Tịch** và dấu ấn riêng (sẹo/mặt nạ) được QC chèn vào prompt cảnh video nếu thiếu, trán không bao giờ trống.
- Tự biên tập kèm **cue sheet SFX + đoạn nhạc theo mood + thông số mix** cho editor. Tool không bịa audio: lee gắn MP3 nhạc nền/SFX đúng mốc cue sheet.

# MV Whisk Studio v1.5.8 — Nút Xóa tất cả nhân vật Tab 2

- Thêm nút **🗑 Xóa tất cả nhân vật** ở Tab 2 LÀM PHIM (đầu thẻ nhân vật và cạnh ô Prompt tổng) để dọn rác trước khi nhập prompt mới, tránh xung đột giảm chất lượng.
- Có hộp xác nhận, xóa thẻ + prompt + Avatar/Full + tham chiếu Tab 3 đồng bộ, báo rõ đã xóa bao nhiêu nhân vật.
- Mặc định **giữ khóa phong cách + thể loại**; tích chọn trong hộp xác nhận mới reset về mặc định cổ phong.

# MV Whisk Studio v1.5.7 — Chỉ Hành Chu/Thanh Yến đeo choker mặt dây siêu nhỏ

- Chỉ **Cố Hành Chu** (hồ lô siêu nhỏ) và **Diệp Thanh Yến** (ngọc bội lá thuốc nhỏ) đeo dây chuyền kiểu **choker cổ phong cao sát cổ**, mặt dây **2-3cm như đồng tiền cổ** nằm ngay hõm cổ, không thòng xuống ngực, cấm mặt dây to.
- Bùi Tịch, Hứa Nghiễn, Hồng Nương và nhân vật khác **không đeo dây chuyền**; prompt/cá tính đã lưu tự được làm sạch theo chốt này.
- Giữ nguyên: cấm phụ kiện thắt lưng thành chùm, Hành Chu đao đeo lưng, ô tuổi một dòng, màu giới tính dịu.

# MV Whisk Studio v1.5.6 — Ô tuổi một dòng ngang

- Ô tuổi trong thẻ nhân vật phim nằm **một dòng duy nhất**: `Trẻ [27] tuổi   Già [60] tuổi`, không còn chia 3 dòng.

# MV Whisk Studio v1.5.5 — Một mặt dây duy nhất, Hành Chu đao đeo lưng, màu giới tính dịu

- Mỗi nhân vật chỉ đúng **1 mặt dây chuyền cổ giữa ngực**; không đeo thêm ngọc bội/hồ lô/đồng xu treo thắt lưng thành chùm, thắt lưng chỉ giữ vũ khí/túi nghề tối thiểu. Bùi Tịch giữ một thẻ nửa đồng xu nhỏ duy nhất.
- **Cố Hành Chu đổi thương thành đao đeo lưng** vỏ đen tua xanh, rút đao qua vai; bỏ bầu rượu bên hông. Prompt/cá tính cũ của Hành Chu tự chuyển sang đao.
- Màu chọn giới tính dịu hơn: Nam vàng đồng trầm, Nữ hồng phấn trầm, hết vàng chói.

# MV Whisk Studio v1.5.2 — Gán cá tính/phong cách từ prompt tổng, icon khóa giới tính

- Parser Prompt tổng (Tab 2 LÀM PHIM) đọc dòng **Cá tính / phong cách:** của từng nhân vật (markdown và text thuần) gán vào ô Cá tính/phong cách; thiếu dòng này thì suy từ vai + câu khóa + phụ kiện, không để trống.
- Icon giới tính trở lại hình **ổ khóa**: khóa Nam màu vàng, khóa Nữ màu hồng; vẫn bấm chọn Nam/Nữ sửa được.

# MV Whisk Studio v1.2.7 — Chốt khoảng tuổi trẻ 20–49, Bùi Tịch kết giao 28 tuổi

- Ô **③ Lúc trẻ** nhận **20–49 tuổi** (46–49 vẫn vào ô trẻ), ô
  **④ Lúc già** nhận **50–100 tuổi**.
- Tuổi kết giao mặc định: **Bùi Tịch 28**, Cố Hành Chu 30,
  Diệp Thanh Yến 26, Hứa Nghiễn 27 (ô già mặc định 60).
  Dự án phim v1.2.6 có Bùi Tịch tuổi trẻ 20 tự chuyển thành 28.

# MV Whisk Studio v1.2.6 — Tham chiếu nhân vật theo tuổi (trẻ/già) cho LÀM PHIM

- **LÀM PHIM → Tab 2: Tạo phim từ kịch bản**: mỗi nhân vật phim có thêm
  2 ô tham chiếu **③ Lúc trẻ (20–49 tuổi)** và **④ Lúc già (50–100 tuổi)**
  bên cạnh ô ① toàn thân + ② avatar mặt, kèm ô sửa số tuổi từng ô
  (mặc định Bùi Tịch 28/60, Hành Chu 30/60, Thanh Yến 26/60,
  Hứa Nghiễn 27/60, Hồng Nương 34/60, Tiểu Thạch 20/60, Minh Dạ 30/60).
- Tên hiển thị kèm tuổi, ví dụ **Bùi Tịch (20 tuổi)** / **Bùi Tịch
  (60 tuổi)**. Kịch bản ghi tên kèm tuổi (hoặc ngữ cảnh lúc trẻ/lúc
  già/flashback) thì AI viết prompt trích dẫn đúng tên+tuổi và tool
  gắn đúng ảnh tham chiếu của ô tuổi đó vào thẻ danh tính khi tạo
  cảnh; thiếu ô đúng tuổi thì fallback ô tuổi còn lại rồi ô ①/②,
  prompt vẫn khóa đúng số tuổi.
- Xuất thân Bùi Tịch đổi từ 12 tuổi thành **20 tuổi** trong kịch bản
  mẫu và luật prompt, giữ khuôn mặt nhất quán trẻ→già.
- Dự án phim v1.2.5 tự migrate thêm ô tuổi, dự án MV không đổi.

# MV Whisk Studio v1.2.5 — LÀM PHIM Tab 2: Tạo phim từ kịch bản

- Thêm **LÀM PHIM → Tab 2: Tạo phim từ kịch bản**, dùng chung máy của
  Tab 2 Tạo MV (nhân vật nhất quán 2 ô tham chiếu + 3 mẫu tóc Full,
  chia phân cảnh, prompt từng cảnh, tạo video tuần tự, cảnh nối tiếp
  bám khung cuối, chuyển Tab 3 biên tập) nhưng **dự án phim lưu riêng**,
  không đụng dự án MV. Tab 2 Tạo MV giữ nguyên.
- Không còn cổng MP3: nhập tên tập phim, dán kịch bản/thoại, độ dài
  tập chuẩn **15:00**, tỉ lệ mặc định **16:9 điện ảnh**.
- Phong cách mặc định **Cổ phong điện ảnh Trung Hoa**: chất concept
  art cổ phong Trung Hoa ở trang phục/bối cảnh/màu sắc/bố cục, nhân
  vật là người thật đóng phim điện ảnh (da/tóc/vải tự nhiên), không
  3D/CGI/hoạt hình/búp bê.
- Gieo sẵn dàn nhân vật Thám tử Bùi Tịch với preset khóa trang phục:
  Bùi Tịch áo xanh thẫm kiếm ngắn nửa đồng xu, Cố Hành Chu thương
  tháo khúc tua xanh (giỏi võ nhất, cứu team), Diệp Thanh Yến trắng
  ngọc túi thuốc/kim châm (thần y), Hứa Nghiễn văn nhân thước sắt/hồ
  sơ, Hồng Nương, Tiểu Thạch, Đường Minh Dạ mặt nạ đen viền bạc kiếm
  cong (cứu team khi Hành Chu vắng mặt).
- Prompt phân tích phim khóa style/tỉ lệ/thời lượng/trang phục
  đầu-cuối/set/thời tiết/ánh sáng/đạo cụ tiếp xúc/hành động/camera/
  thoại/continuity; negative chữ/logo/hiện đại/đổi mặt/tay thừa.

# MV Whisk Studio v1.2.4 — Lên ý tưởng đọc thật kênh đối thủ, giữ đúng ngách

- Mục **Lên ý tưởng** có ô riêng **Kênh đối thủ** (link hoặc @kênh):
  tool đọc thật video của đối thủ, học công thức tiêu đề/góc kể đang
  thắng, đồng thời lưu kênh đó vào Đối thủ.
- Nội dung ý tưởng bắt buộc thuộc **ngách của kênh lee** (mặc định
  shan hai jing): không còn bê nguyên chủ đề của đối thủ sang, ví dụ
  đối thủ làm quái vật phương Tây thì ý tưởng vẫn là dị thú Sơn Hải
  Kinh theo cùng công thức documentary.
- Dán link kênh vào ô ngách cũng được, tool tự nhận diện là đối thủ.

# MV Whisk Studio v1.2.3 — hết tự ngắt kết nối khi chuyển sang tab khác

Nguyên nhân: server tự tắt khi không nhận heartbeat quá 15 giây, mà
trình duyệt bóp timer của tab nền (thưa dần tới 1 lần/phút, lâu hơn
thì đóng băng tab tiết kiệm bộ nhớ). Sang tab khác làm việc một lúc
quay lại là server đã tự tắt, phải mở lại tool.

- **Phân biệt đóng thật với chuyển tab:** chỉ khi đóng tab/trình
  duyệt (sự kiện pagehide) tool mới báo server tắt, sau 45 giây
  không tab nào nối lại. Reload/nâng cấp nối lại ngay nên không tắt.
- **Chuyển sang tab khác, thu nhỏ cửa sổ, tab bị đóng băng:** server
  giữ kết nối, quay lại dùng tiếp ngay, không phải mở lại tool.
  Chỉ sau 4 giờ im lặng hoàn toàn (trình duyệt treo/bị tắt cưỡng bức
  không kịp báo) server mới tự dọn.
- Quay lại tab tool là heartbeat gửi ngay lập tức.

# MV Whisk Studio v1.2.2 — hồ nhiều YouTube API key, tự xoay khi hết quota

- **Nhập nhiều key:** LÀM PHIM → Nghiên cứu thị trường → Cài đặt, dán
  mỗi dòng một YouTube Data API key. Key cũ đã nhập tự chuyển vào hồ.
- **Cân bằng tải:** mỗi lượt quét tool chọn key dùng ít quota nhất
  trong ngày trước, để các key hao đều.
- **Tự xoay key:** key nào báo hết quota (quotaExceeded) hoặc không
  hợp lệ thì tool đánh dấu, báo một dòng và tự chuyển sang key kế
  tiếp ngay trong lượt quét đó, không làm hỏng kết quả đang quét.
  Key hết quota được bỏ qua tới ngày mới (quota reset nửa đêm giờ
  Pacific); hết tất cả key thì báo rõ.
- **Theo dõi từng key:** Cài đặt hiện quota ước tính đã dùng của từng
  key (chỉ hiện 4 ký tự cuối), trạng thái còn dùng/hết quota/key lỗi,
  nút kiểm tra tất cả key và đặt lại trạng thái.
- **Lưu ý quota theo project:** 10.000 đơn vị/ngày tính theo Google
  Cloud project. Nhiều key cùng một project vẫn dùng chung 10.000;
  muốn cộng dồn phải lấy key từ các project khác nhau (2 project =
  20.000/ngày...). Cài đặt trong tool ghi rõ điều này.

# MV Whisk Studio v1.2.1 — menu nhóm xổ/thu, hết chồng Tab 1, tự kiểm tra API

- **Menu nhóm dạng accordion:** bấm nhóm nào (QUẢN LÝ / TẠO MV /
  AFFILIATE / LÀM PHIM) thì chỉ nhóm đó xổ danh sách bên trong, nhóm
  khác thu gọn; bấm lại nhóm đang mở để thu. Chuyển tab tự mở đúng
  nhóm chứa tab.
- **Hết hòa trộn/chồng menu với Tab 1 Thumbnail:** nền menu overlay
  trước đây bị trong suốt do một khai báo CSS hỏng, nay menu đặc,
  nằm trên hẳn lớp biên tập; đang thu gọn biểu tượng mà mở menu ở
  Tab 1/Workflow vẫn hiện đầy đủ chữ, nút thu gọn trong menu overlay
  đóng menu sạch thay vì để lại dải biểu tượng chồng lên panel.
- **Click ngoài menu tự đóng:** menu đang mở (Tab 1, Workflow, màn
  hẹp) bấm bất kỳ điểm nào ngoài vùng menu là menu đóng ngay, cú
  bấm đó không chạm vào canvas/panel phía dưới. Esc cũng đóng.
- **Tự kiểm tra API khi mở tool/F5:** có key đã lưu là tool tự kiểm
  tra ngay, báo **API OK** kèm giờ kiểm tra + model khả dụng (cảnh
  báo nếu thiếu model đang chọn), hoặc **API LỖI** kèm nguyên nhân và
  cách xử lý. Đổi key/Base URL cũng tự kiểm tra lại sau ít giây.
  Không còn trạng thái “đã nhập key — chưa kiểm tra” mỗi lần mở.

# MV Whisk Studio v1.2.0 — LÀM PHIM Tab 1: Nghiên cứu thị trường & đối thủ

Nhóm **LÀM PHIM** có tab đầu tiên thật: **Tab 1 Nghiên cứu thị trường**
(thay mục “Sắp có”), để nghiên cứu kênh đối thủ và thị trường trước khi
làm phim.

- **Khám phá:** quét video YouTube thật theo từ khóa/thị trường/ngôn ngữ,
  lọc view/outlier/độ dài, xếp theo outlier/view/view-ngày, video giống,
  lưu thư viện, xuất CSV.
- **Tìm và phân tích:** nhập @kênh/link kênh/link video → sub, tổng view,
  view trung vị từ tối đa 30 video gần nhất, độ dài thường gặp, tỉ lệ view
  nằm ở một video, ước tính doanh thu quảng cáo theo RPM (ghi rõ ước tính).
- **Outlier:** video vượt xa mức thường của chính kênh.
- **Từ khóa:** so sánh tối đa 5 từ khóa — điểm cơ hội/nhu cầu/cạnh tranh/
  khoảng trống tính từ mẫu 25 video đầu (ghi rõ căn cứ), từ khóa liên quan
  từ gợi ý tìm kiếm YouTube, biểu đồ Google Trends (YouTube).
- **Chọn ngách:** ngách dựng sẵn gồm ancient mythology documentary,
  animated history, shan hai jing, chinese mythology…; quét thật, xếp hạng
  cơ hội và ước tính $/tháng để so sánh tương đối; thêm ngách riêng được.
- **Kênh của tôi:** thêm kênh của lee, so với đối thủ đã lưu.
- **Thư viện / Đối thủ / Sổ ý tưởng:** lưu local, phân tích lại, xóa.
- **Lên ý tưởng:** từ từ khóa + video outlier + đối thủ; có API AI ở
  Login API thì dùng AI, chưa có thì dựng theo mẫu tiêu đề thắng.
- **Cài đặt:** nhập YouTube Data API key (chỉ lưu trên máy, server không
  lưu/không log key), thị trường/ngôn ngữ/RPM mặc định, quota đã dùng
  ước tính, xóa nhớ đệm. Chưa nhập key thì tab báo rõ và hướng dẫn lấy
  key miễn phí, không hiển thị số liệu giả.

Server thêm proxy nghiên cứu chỉ chạy loopback trên PC, chỉ GET tới danh
sách host/path cố định (YouTube Data API, gợi ý tìm kiếm, RSS kênh,
Google Trends) chống SSRF; lỗi nghiên cứu không ảnh hưởng các tab khác.
Gói update chỉ chứa file trong allowlist updater cũ.

# MV Whisk Studio v1.1.4 — sửa khẩn tool không mở được / HTTP 503 cổng 8765

Bản sửa khẩn cho lỗi bấm shortcut mà `localhost:8765` báo
`ERR_CONNECTION_REFUSED` rồi **“HTTP Error 503. The service is unavailable.”**
Chẩn đoán thật trên máy người dùng: `netstat` cổng 8765 chỉ còn `TIME_WAIT`
[::1], không có LISTENING; `netsh http show urlacl` còn **Reserved URL
`http://+:8765/`**; `netsh http show servicestate` không có 8765. Tức là
http.sys còn giữ đăng ký wildcard sót nhưng không còn tiến trình phục vụ,
nên trả 503 cho localhost và chặn server bind lại prefix localhost. Kèm
theo, trạng thái iPhone cùng WiFi cũ (`enabled` nhưng bind LAN
`Access denied`, cổng từng nhảy 8767) có thể làm các lần mở sau chết im
lặng trong cửa sổ ẩn.

**v1.1.4 sửa fail-safe:**

- Mở shortcut luôn đưa `localhost:8765` lên trước: health check thật phân
  biệt **connection refused** với **HTTP 503 http.sys**; mutex/PID còn tồn
  tại nhưng health fail thì dọn đúng tiến trình tool treo (PID file +
  command line `server.ps1`, không kill process lạ) rồi start lại, không
  mở trình duyệt vào cổng chết.
- Nhận diện Reserved URL wildcard `http://+:8765/` không listener: nếu
  User của ACL khớp user Windows hiện tại, hiện hộp thoại đề nghị sửa,
  bấm **Yes** → UAC xóa đúng ACL wildcard đó (ghi `urlacl-repair.log`)
  rồi bind lại 8765. **Không tự xóa URL ACL của ứng dụng khác** khi
  user/owner không khớp; bấm No thì tool thử cổng dự phòng và không hỏi
  lại trong 24 giờ.
- Không bao giờ tạo URL ACL wildcard nữa: nút cấp quyền cũ khi chưa dò
  được IP LAN từng fallback `http://+:8765/` — đã bỏ hẳn. Localhost không
  cần ACL; iPhone LAN chỉ cấp ACL theo IP mạng nhà cụ thể.
- Bind LAN lỗi (`Access denied`…) thì **tự tắt iPhone cùng WiFi trong
  trạng thái**, log một dòng, localhost vẫn phục vụ; giao diện hiện cảnh
  báo LAN đã tự tắt kèm nút **Cấp quyền Windows / Thử lại mở cổng LAN**.
- Không nhảy cổng 8766/8767 khi 8765 trống: cổng chuẩn được thử lại vài
  lần chờ http.sys nhả prefix/queue; chỉ khi ứng dụng lạ thật sự chiếm
  mới fallback, và trang ở cổng dự phòng tự chuyển về `localhost:8765`
  khi cổng chuẩn sống lại.
- Server crash trước khi listen: ghi `server.log` đầy đủ và hiện
  MessageBox tiếng Việt kèm đường dẫn nhật ký, không chết im lặng.

**Nếu tool không mở được để nâng cấp trong tool:** tải
`MV-Whisk-Studio-Setup.exe` v1.1.4 từ GitHub Releases của repo này và cài
đè lên bản cũ — dự án, workflow, Prompt mẫu và cài đặt được giữ nguyên.
Sau cài đè, mở shortcut: nếu hộp thoại sửa cổng 8765 hiện, bấm **Yes** rồi
**Yes** ở UAC. Khắc phục thủ công và lệnh kiểm tra
`netstat`/`netsh http show urlacl`/`servicestate` xem mục “Tool không mở
được / HTTP 503” trong README.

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
