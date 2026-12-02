# Học theo nhóm kiến thức

Mục tiêu: đọc được bản đồ kiến thức trước khi luyện, phân biệt các khái niệm gần nhau, nhận diện bẫy và kiểm chứng từng kết luận bằng câu gốc.

`knowledge-groups.json` là nội dung biên soạn của app: 18 nhóm, mỗi câu gốc thuộc đúng một nhóm chính. Các mục `summary`, `memoryRules`, `anchors`, `logic`, `traps` gồm nội dung và `questionIds` để đối chiếu. Phân nhóm dựa trên nội dung trọng tâm; câu liên quan nhiều lĩnh vực vẫn giữ một nhóm chính để tổng luôn là 430.

Ngân hàng gốc `questions.json`, số câu, phương án, đáp án và trang PDF được giữ nguyên. Cách phân nhóm cũ trong `topics.json` được giữ làm nguồn lịch sử; nhóm hiển thị mới được suy ra từ `knowledge-groups.json`. Tiến độ và lịch sử tiếp tục gắn với ID câu gốc, không tạo tài khoản hay bản tiến độ mới.

Quy trình: chọn nhóm → đọc tóm tắt và mẹo nhớ → bắt đầu câu hỏi hoặc ôn nhóm → xem giải thích → mở câu/trang nguồn để kiểm chứng. Đọc hướng dẫn hoặc mở PDF không tự đánh dấu câu đã học. Các số liệu, mốc thời gian và ngoại lệ trong hướng dẫn bám theo câu nguồn được dẫn; không tự thay đáp án theo một phiên bản văn bản khác.

Danh sách nhóm hiển thị liên tục đầy đủ câu hỏi và bốn phương án, dùng chung renderer đáp án và giải thích với bộ chính. Mỗi thẻ có thứ tự trong nhóm và liên kết “Câu gốc” để mở đúng câu trong bộ chính. Chọn đáp án ghi qua `recordAnswer` với ID gốc và lịch sử `learn`, nên tiến độ, câu sai, đánh dấu và đồng bộ dùng chung. Kết quả mới nhất từ bộ chính hoặc lượt ôn đã nộp cũng hiển thị khi quay lại nhóm. “Làm lại” chỉ mở một lần trả lời mới, không xóa lịch sử.

Liên kết PDF, bài giảng và căn cứ hiện trong giải thích sau khi trả lời. Đọc hướng dẫn, cuộn danh sách và bấm “Làm lại” không tự ghi lượt học. Trạng thái làm lại chỉ giữ tạm trong giao diện và được xóa khi đổi tài khoản hoặc chuyển chế độ.

Nội dung chỉnh sửa tại `knowledge-groups.json`. Build phải kiểm tra đủ 430 ID, không trùng nhóm, dẫn chứng hợp lệ và đủ năm phần hướng dẫn cho mọi nhóm. Chỉ publish GitHub Pages theo `AGENTS.md`.

Kiểm tra luồng nhóm: build, phục vụ `dist` tại cổng 8843, chạy `node tools/group-practice.browser.cjs`. Cần Playwright và Edge; đặt `PLAYWRIGHT_PATH` nếu dùng thư viện runtime ngoài dự án. Có thể truyền URL GitHub Pages làm đối số để kiểm tra bản public. Bài kiểm tra chạy trong browser context riêng, chặn SDK Firebase và không ghi dữ liệu lên cloud.
