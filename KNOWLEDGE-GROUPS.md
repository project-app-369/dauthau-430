# Học theo nhóm kiến thức

Mục tiêu: đọc được bản đồ kiến thức trước khi luyện, phân biệt các khái niệm gần nhau, nhận diện bẫy và kiểm chứng từng kết luận bằng câu gốc.

`knowledge-groups.json` là nội dung biên soạn của app: 18 nhóm, mỗi câu gốc thuộc đúng một nhóm chính. Các mục `summary`, `memoryRules`, `anchors`, `logic`, `traps` gồm nội dung và `questionIds` để đối chiếu. Phân nhóm dựa trên nội dung trọng tâm; câu liên quan nhiều lĩnh vực vẫn giữ một nhóm chính để tổng luôn là 430.

Ngân hàng gốc `questions.json`, số câu, phương án, đáp án và trang PDF được giữ nguyên. Cách phân nhóm cũ trong `topics.json` được giữ làm nguồn lịch sử; nhóm hiển thị mới được suy ra từ `knowledge-groups.json`. Tiến độ và lịch sử tiếp tục gắn với ID câu gốc, không tạo tài khoản hay bản tiến độ mới.

Quy trình: chọn nhóm → đọc tóm tắt và mẹo nhớ → bắt đầu câu hỏi hoặc ôn nhóm → xem giải thích → mở câu/trang nguồn để kiểm chứng. Đọc hướng dẫn hoặc mở PDF không tự đánh dấu câu đã học. Các số liệu, mốc thời gian và ngoại lệ trong hướng dẫn bám theo câu nguồn được dẫn; không tự thay đáp án theo một phiên bản văn bản khác.

Mỗi câu trong danh sách nhóm và màn luyện có nhãn số câu gốc, liên kết trang PDF nguồn, và đường mở câu đó trong ngân hàng đầy đủ. Dẫn chiếu bài giảng tiếp tục dùng đúng phần PDF/trang đã trích trong ngân hàng.

Nội dung chỉnh sửa tại `knowledge-groups.json`. Build phải kiểm tra đủ 430 ID, không trùng nhóm, dẫn chứng hợp lệ và đủ năm phần hướng dẫn cho mọi nhóm. Chỉ publish GitHub Pages theo `AGENTS.md`.
