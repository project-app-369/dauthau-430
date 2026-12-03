# Thuật ngữ trong app

`glossary.json` chứa 244 mục tra cứu thuộc 14 nhóm, gồm 46 mục viết tắt và ký hiệu. Nội dung lấy từ bảng tra cứu đã biên soạn ngày 04/12/2026 theo ngân hàng 430 câu và phần kiến thức nhóm. Mỗi mục có tên, cách hiểu, giải thích, điểm phân biệt và ID các câu có ngữ cảnh liên quan. Liên kết câu là để kiểm chứng ngữ cảnh, không phải xác nhận rằng mọi phương án của câu đều đúng. Mục VBHN giải thích ký hiệu văn bản dùng khi tra nguồn và không có câu khớp trực tiếp trong ngân hàng.

Mở từ Bài giảng → Mở bảng thuật ngữ, hoặc truy cập `?mode=glossary`. Bảng có tìm kiếm không dấu và lọc theo nhóm thuật ngữ. Cả dữ liệu và mã được nhúng vào shell HTML để dùng ngoại tuyến sau khi PWA lưu bản mới.

`glossary.js` nhận diện cụm dài trước, có ranh giới từ Unicode và xử lý cách xuống dòng như E- HSMT. Các bí danh quan trọng nằm ở `glossaryExtraAliases`. Không tự gán nghĩa cho các biến A/B/X/Y hoặc số La Mã trong đề. Thuật ngữ được bấm trong đề, giải thích và kiến thức nhóm; phương án trả lời giữ một nút chọn duy nhất. Những thuật ngữ nằm trong phương án được tra qua phần “Thuật ngữ trong câu”, tránh lồng nút tương tác trong nút trả lời.

Hộp thoại native hỗ trợ Tab, Escape và trả focus về vị trí mở. Tra cứu không gọi `recordAnswer`, không thay trạng thái câu, đáp án đang chọn hoặc session bài ôn. Chỉ khi người dùng bấm liên kết câu gốc mới chuyển sang câu tương ứng; bài ôn chưa nộp vẫn giữ session theo cơ chế cũ.

Kiểm tra bằng `node tools/glossary.browser.cjs` sau khi build và phục vụ dist ở cổng 8843; có thể truyền URL public làm đối số. Cần Playwright và Edge, hoặc đặt `PLAYWRIGHT_PATH` tới thư viện runtime. Bài kiểm tra dùng browser context riêng và chặn SDK Firebase, không ghi dữ liệu cloud. Bao gồm đủ 244 định nghĩa, giữ nguyên 430 đề, tìm/lọc, modal/bàn phím, đáp án bài ôn, reload, offline và mobile/dark.
