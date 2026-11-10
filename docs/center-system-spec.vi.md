# Đặc tả hệ thống quản lý trung tâm giảng dạy đa môn

Phiên bản 0.1 · 06/11/2026 · Bản đặc tả để lập backlog và nghiệm thu.

## 1. Mục tiêu và phạm vi

Trung tâm quản lý nhiều cơ sở, nhiều môn và nhiều lớp. Một học sinh có thể học nhiều lớp song song. Hệ thống theo dõi từ ghi danh, xếp lịch, điểm danh, xin nghỉ và học bù đến bài tập, kiểm tra trắc nghiệm, học phí và thông báo.

- **Backend API** là nơi xử lý nghiệp vụ, kiểm tra quyền và lưu dữ liệu dùng chung.
- **Web** phục vụ quản trị, vận hành cơ sở, giảng dạy và tra cứu của học sinh, phụ huynh.
- **Một app mobile** phục vụ giáo viên, trợ giảng, phụ huynh và học sinh. Trang chủ và thao tác thay đổi theo quyền của tài khoản.
- **Kênh thông báo** gồm hộp thư dùng chung trên web và app, push trên app, Zalo dành cho phụ huynh.

Repo hiện có Backend Node.js và Web React, TypeScript, Ant Design chạy riêng. Cập nhật triển khai 10/11/2026: Backend có SQLite tương thích và adapter PostgreSQL lưu snapshot JSONB, dữ liệu và phiên được lưu bền; chọn PostgreSQL khi cấu hình DATABASE_URL. Server PostgreSQL ngoài chưa được xác nhận kết nối. Ứng dụng mobile sẽ nằm trong repo Git riêng và gọi chung API. Trước khi vận hành thực tế cần kiểm chứng migration, backup/restore, phân quyền và tải trên môi trường triển khai. Xem ../PROGRESS.md để biết trạng thái thực hiện và ../TASKS.md để theo dõi phần còn lại; các mục dưới đây mô tả yêu cầu sản phẩm, không tự xác nhận đã hoàn thành. Đặc tả viết bằng tiếng Việt, giao diện hiện hữu theo thiết kế và ngôn ngữ tiếng Anh của dự án.

## 2. Vai trò và phạm vi dữ liệu

| Vai trò | Phạm vi | Quyền chính |
|---|---|---|
| Admin | Toàn trung tâm | Quản lý cơ sở, tài khoản, phân quyền, danh mục, cấu hình và báo cáo tổng hợp |
| Quản lý cơ sở | Cơ sở được giao | Quản lý phòng, lớp, ghi danh, lịch, phân công, yêu cầu nghỉ, học phí và thông báo cơ sở |
| Giáo viên | Lớp và buổi được phân công | Xem danh sách, điểm danh, duyệt nghỉ buổi, giao bài, chấm bài, tạo đề và công bố điểm |
| Trợ giảng | Lớp và buổi được phân công | Điểm danh và theo dõi bài nộp. Chấm bài khi được cấp quyền |
| Phụ huynh | Con đã xác nhận liên kết | Xem lịch, chuyên cần, bài tập, kết quả đã công bố và học phí. Gửi yêu cầu nghỉ, đặt học bù, thanh toán khi kênh thanh toán khả dụng |
| Học sinh | Hồ sơ của mình và lớp đã ghi danh | Xem lịch, chọn học bù, nộp bài, làm trắc nghiệm, xem kết quả và học phí của mình |

Giữ chính sách Admin / Teacher / Student hiện hữu khi mở rộng. Backend kiểm tra cả quyền thao tác lẫn phạm vi từng bản ghi, kể cả khi tải tệp hoặc mở liên kết từ thông báo. Quản lý cơ sở và trợ giảng nhận phạm vi qua phân công. Phụ huynh nhận phạm vi qua liên kết giám hộ đã được trung tâm xác nhận. Một phụ huynh có thể liên kết nhiều con và một học sinh có thể có nhiều người giám hộ.

## 3. Danh mục, lớp học và ghi danh

| Đối tượng | Dữ liệu và thao tác |
|---|---|
| Cơ sở, phòng học | Mã, tên, địa chỉ, sức chứa, trạng thái. Tạo, tra cứu, sửa, lưu trữ |
| Môn và khóa học | Môn, cấp độ, nội dung theo buổi, số buổi, mức phí. Một khóa có thể mở nhiều lớp |
| Lớp | Khóa, cơ sở, sĩ số tối đa, lịch, nhân sự, ngày bắt đầu và kết thúc. Trạng thái dự kiến, tuyển sinh, đang học, hoàn thành hoặc hủy |
| Buổi học | Lớp, nội dung, thời gian, phòng, giáo viên, trợ giảng. Có thể đổi lịch, đổi phòng, thay người dạy hoặc hủy |
| Hồ sơ và tài khoản | Quản lý học sinh, phụ huynh, giáo viên, trợ giảng. Kích hoạt hoặc khóa tài khoản, xác nhận quan hệ giám hộ |
| Ghi danh | Học sinh, lớp, thời gian hiệu lực, tình trạng học thử, đang học, bảo lưu, hoàn thành hoặc thôi học |

Khi xếp hoặc đổi lịch, kiểm tra trùng phòng, nhân sự và lịch học của học sinh. Kiểm tra sĩ số khi ghi danh và khi nhận học bù. Chuyển lớp kết thúc ghi danh cũ và tạo ghi danh mới theo ngày hiệu lực, giữ lịch sử hai lớp và tạo điều chỉnh học phí nếu cần.

Các màn danh sách hỗ trợ tìm kiếm, lọc theo phạm vi và phân trang. Dữ liệu đã có điểm danh, bài nộp, điểm thi hoặc giao dịch được lưu trữ thay vì xóa khỏi lịch sử.

## 4. Điểm danh, xin nghỉ và học bù

### DD — Điểm danh theo buổi

1. Giáo viên hoặc trợ giảng mở buổi được phân công và xem danh sách học sinh thường xuyên lẫn học sinh học bù.
2. Ghi nhận nội dung đã dạy và trạng thái **Chưa điểm danh**, **Có mặt**, **Đi muộn**, **Vắng có phép** hoặc **Vắng không phép**. Ghi số phút muộn hoặc lý do khi phù hợp.
3. Chốt khi mọi học sinh trong danh sách đã có trạng thái. Web và app hiển thị kết quả, hệ thống phát thông báo theo cấu hình.
4. Sửa sau khi chốt cần quyền riêng và lý do. Nhật ký ghi người sửa, thời điểm, giá trị trước và sau. Nếu việc sửa ảnh hưởng kết quả học bù, cập nhật trạng thái liên quan và thông báo lại.

### NP — Yêu cầu của phụ huynh

| Loại | Thông tin gửi | Người xử lý | Hiệu lực khi duyệt |
|---|---|---|---|
| Xin nghỉ buổi | Con, một hoặc nhiều buổi, lý do | Giáo viên phụ trách hoặc quản lý cơ sở | Hiện thông tin xin phép trong danh sách điểm danh. Chỉ ghi **Vắng có phép** nếu học sinh thực tế vắng |
| Xin bảo lưu | Ghi danh, khoảng thời gian, lý do | Quản lý cơ sở | Tạm dừng ghi danh từ ngày hiệu lực, ghi phương án quay lại và xử lý phí theo chính sách |
| Xin thôi học | Một số hoặc toàn bộ ghi danh đang học, ngày hiệu lực, lý do | Quản lý cơ sở | Kết thúc các ghi danh đã chọn và xử lý số dư, công nợ hoặc hoàn tiền nếu có |

Trạng thái yêu cầu gồm **Chờ duyệt**, **Đã duyệt**, **Từ chối** và **Đã rút**. Phụ huynh được rút khi còn chờ duyệt. Yêu cầu chờ duyệt chưa thay đổi điểm danh, ghi danh hoặc học phí. Lưu người xử lý, thời điểm, ngày hiệu lực và lý do từ chối. Với nhiều lớp, từng mục được chuyển đến người có quyền trong cơ sở tương ứng.

### HB — Đặt buổi học bù

1. Sau khi buổi gốc được chốt **Vắng có phép**, backend kiểm tra chính sách học bù và mở quyền chọn cho học sinh và phụ huynh liên kết.
2. Danh sách chỉ gồm **buổi đã có lịch thuộc lớp khác**, cùng môn, nội dung tương đương, chưa diễn ra, còn chỗ và không trùng lịch học sinh. Cơ sở xác định các buổi tương đương và phạm vi cơ sở được phép nhận học bù.
3. Khi đặt, backend kiểm tra lại điều kiện và giữ chỗ trong một giao dịch. Mỗi học sinh có tối đa một đặt chỗ còn hiệu lực cho mỗi buổi vắng. Học sinh và phụ huynh cùng nhìn thấy đăng ký đó.
4. Lớp nhận thấy học sinh với nhãn **Học bù**. Chỉ khi điểm danh buổi nhận đã chốt **Có mặt** hoặc **Đi muộn** thì buổi gốc hiện **Vắng có phép · Đã học bù**.
5. Khi hủy đặt chỗ hoặc lớp nhận hủy buổi, giải phóng chỗ và thông báo. Quyền chọn lại phụ thuộc thời hạn và chính sách. Học 1:1 và xem lại bài giảng nằm ngoài danh sách phương án học bù.

## 5. Bài tập và kiểm tra

### BT — Bài tập về nhà

- Giáo viên tạo bản nháp, chọn lớp, hướng dẫn, hạn nộp, thang điểm và tài liệu, sau đó công bố. Kiểu bài gồm chọn đáp án, nhập nội dung hoặc nộp ảnh/PDF.
- Học sinh có thể lưu nháp, chụp hoặc tải nhiều ảnh, xem trước, xoay và sắp xếp trang. Bản gửi chính thức được tạo khi xác nhận nộp. Mỗi lần nộp lại tạo một phiên bản và giữ lịch sử.
- Backend ghi thời điểm nhận và xác định nộp đúng hạn hoặc muộn. Giáo viên cấu hình quyền nộp muộn và nộp lại.
- Giáo viên hoặc trợ giảng có quyền chấm ghi điểm, nhận xét và yêu cầu làm lại. Học sinh và phụ huynh xem kết quả sau khi công bố.
- Tệp bài làm lưu riêng tư. Backend xác thực quyền trước khi cấp đường dẫn tải có thời hạn.

### KT — Kiểm tra trực tuyến chỉ trắc nghiệm

- Ngân hàng câu hỏi theo môn, cấp độ, chủ đề và độ khó. Hỗ trợ một hoặc nhiều đáp án đúng. Đề gồm thời gian mở, thời gian đóng, thời lượng, số lượt, thang điểm và quy tắc công bố.
- Khi bắt đầu, backend xác minh ghi danh, khung giờ và lượt còn lại. Lượt thi giữ phiên bản đề, thứ tự câu hỏi và đáp án đã trộn. Payload trong khi thi chỉ chứa nội dung cần làm bài.
- Hạn lượt thi là mốc sớm hơn giữa giờ đóng đề và thời điểm bắt đầu cộng thời lượng. Máy chủ là nguồn thời gian. Web và app tự lưu đáp án đã đồng bộ và cho tiếp tục cùng lượt khi đăng nhập lại trước hạn.
- Học sinh nộp bài hoặc backend tự kết thúc tại hạn bằng đáp án đã nhận. Yêu cầu nộp gửi lại trả về cùng kết quả. Backend chấm theo phiên bản đề và chỉ công bố điểm, đáp án theo cấu hình.
- Mặc định đề xuất cho MVP là chấm trọn điểm khi chọn đúng toàn bộ đáp án của câu, tính điểm cao nhất nếu cho nhiều lượt. Giáo viên có thể công bố sau khi đề đóng.

## 6. Học phí và thanh toán

1. Quản lý cấu hình biểu phí theo khóa, tháng, số buổi hoặc đợt. Ghi danh hoặc kỳ thu tạo **khoản phải thu** với số tiền, hạn và các điều chỉnh đã duyệt.
2. Phụ huynh xem số phải đóng, số đã đóng và còn thiếu. Quản lý ghi nhận tiền mặt hoặc đối soát chuyển khoản. Khi tích hợp thanh toán trực tuyến, backend xác thực thông báo của nhà cung cấp và xử lý mỗi giao dịch duy nhất.
3. Hỗ trợ đóng một phần, xuất xác nhận thanh toán và theo dõi công nợ. Ảnh chuyển khoản là chứng từ để kiểm tra. Trạng thái đã thanh toán dựa trên xác nhận của người có quyền hoặc kết quả đối soát.
4. Chuyển lớp, bảo lưu, thôi học và hoàn tiền tạo bút toán điều chỉnh có lý do, người duyệt và liên kết giao dịch gốc. Báo cáo tách số phải thu, số thực thu, hoàn tiền và số dư.

MVP ghi nhận tiền mặt và chuyển khoản do quản lý xác nhận. Tự động đối soát và thu trực tuyến là phần mở rộng sau khi chọn nhà cung cấp.

## 7. Thông báo trên web, app và Zalo

| Sự kiện | Người nhận | Kênh đề xuất |
|---|---|---|
| Đổi lịch, hủy buổi, đổi phòng | Người học, phụ huynh và nhân sự liên quan | Hộp thư, push, Zalo cho phụ huynh |
| Chốt vắng hoặc đi muộn | Học sinh và phụ huynh | Hộp thư, push hoặc Zalo theo cấu hình |
| Duyệt hoặc từ chối nghỉ | Phụ huynh gửi yêu cầu, học sinh và nhân sự liên quan | Hộp thư, push, Zalo cho phụ huynh |
| Mở quyền chọn học bù, đặt thành công hoặc hủy buổi bù | Học sinh và phụ huynh | Hộp thư, push, Zalo theo cấu hình |
| Giao bài, lịch thi, công bố kết quả | Học sinh và phụ huynh liên kết | Hộp thư, push |
| Nhắc học phí và xác nhận thu | Phụ huynh liên kết | Hộp thư, push, Zalo theo cấu hình |

Thông báo có trạng thái đã đọc theo tài khoản. Phụ huynh lọc theo từng con và cấu hình kênh nhận. Quản lý được soạn thông báo trong phạm vi cơ sở, giáo viên trong lớp phụ trách. Liên kết dẫn tới bản ghi sau khi đăng nhập và kiểm tra quyền.

Zalo dùng OA của trung tâm và ZBS Template Message theo mẫu đã duyệt, gửi theo số điện thoại hoặc UID đủ điều kiện. Chỉ gửi tóm tắt phù hợp với mẫu. Lưu trạng thái gửi theo kênh và chống gửi trùng khi thử lại. Lỗi push hoặc Zalo vẫn giữ thông báo trong hộp thư.

## 8. Màn hình và báo cáo

| Bề mặt | Màn hình chính |
|---|---|
| Web quản trị | Tổng quan, cơ sở, phòng, tài khoản, học sinh và người giám hộ, nhân sự, khóa, lớp, lịch, ghi danh, yêu cầu nghỉ, học phí, báo cáo, cấu hình thông báo |
| Web giảng dạy | Lớp phụ trách, lịch, điểm danh, yêu cầu nghỉ buổi, bài tập, bài nộp, ngân hàng câu hỏi, đề và kết quả |
| Web và app phụ huynh | Chọn con, lịch, chuyên cần, yêu cầu nghỉ, học bù, bài tập và kết quả, học phí, thông báo |
| Web và app học sinh | Trang hôm nay, lịch, học bù, bài tập và camera nộp bài trên app, kiểm tra, kết quả, học phí, thông báo |
| App giáo viên và trợ giảng | Lịch hôm nay, lớp được giao, điểm danh, danh sách học bù, bài nộp và thông báo. Quyền giao, chấm và công bố theo vai trò |

Báo cáo theo kỳ, cơ sở, môn và lớp gồm sĩ số, chuyên cần, tỷ lệ nộp, kết quả kiểm tra, công nợ và thực thu. Tỷ lệ chuyên cần tách điểm danh buổi gốc và tỷ lệ học bù hoàn tất để đọc đúng lịch sử.

## 9. Dữ liệu và hợp đồng API

| Nhóm | Bản ghi chính và quan hệ |
|---|---|
| Danh tính | Account, Role, BranchAssignment, ClassAssignment, StudentProfile, GuardianLink |
| Đào tạo | Branch, Room, Subject, Course, LessonTopic, Class, Enrollment, ClassSession |
| Chuyên cần | Attendance theo buổi và học sinh, LeaveRequest và các mục yêu cầu, MakeupBooking nối buổi gốc và buổi nhận |
| Bài tập | Assignment, Submission, SubmissionVersion, Attachment, Grade |
| Kiểm tra | QuestionVersion, QuizVersion, Attempt, Answer, Result |
| Tài chính | Charge, Payment, PaymentAllocation, Adjustment, Refund |
| Thông báo | Notification, NotificationRecipient, ChannelDelivery, DeviceRegistration, ChannelPreference |
| Kiểm soát | AuditEvent, Session, khóa chống xử lý lặp |

Các route dưới đây là hợp đồng **đề xuất** cho API phiên bản mới. Tài liệu OpenAPI mô tả payload, phân trang, mã lỗi và quyền khi triển khai.

| Nhóm | Route đại diện |
|---|---|
| Phiên và hồ sơ | `POST /api/v1/auth/login`, `GET /api/v1/me` |
| Danh mục và ghi danh | `/api/v1/branches`, `/api/v1/courses`, `/api/v1/classes`, `/api/v1/enrollments` |
| Buổi và điểm danh | `GET /api/v1/sessions`, `PUT /api/v1/sessions/{id}/attendance`, `POST /api/v1/sessions/{id}/attendance/finalize` |
| Nghỉ và học bù | `POST /api/v1/leave-requests`, `POST /api/v1/leave-requests/{id}/decision`, `GET /api/v1/makeup-options?attendanceId=...`, `POST /api/v1/makeup-bookings` |
| Bài tập | `/api/v1/assignments`, `POST /api/v1/assignments/{id}/submissions`, `POST /api/v1/submissions/{id}/grade` |
| Kiểm tra | `POST /api/v1/quizzes/{id}/attempts`, `PUT /api/v1/attempts/{id}/answers`, `POST /api/v1/attempts/{id}/submit` |
| Tài chính | `/api/v1/charges`, `POST /api/v1/payments`, `POST /api/v1/payments/{id}/refunds` |
| Thông báo | `GET /api/v1/notifications`, `POST /api/v1/notifications/{id}/read`, `PUT /api/v1/me/notification-preferences` |

- Web và app dùng HTTPS. App lưu thông tin đăng nhập dài hạn trong vùng lưu trữ an toàn của hệ điều hành. Backend hỗ trợ thu hồi phiên khi khóa tài khoản hoặc đổi quyền.
- Danh sách lọc theo phạm vi phía backend. Các thao tác đặt bù, nộp bài, chốt lượt thi và ghi nhận giao dịch hỗ trợ gửi lại an toàn. Xung đột như hết chỗ trả lỗi nghiệp vụ để client tải lại.
- Lưu mốc thời gian chuẩn ở backend, hiển thị theo múi giờ cấu hình của trung tâm. Gửi thông báo qua hàng đợi để lỗi của kênh ngoài không làm mất giao dịch đã xác nhận.
- Tệp có giới hạn loại và kích thước, kiểm tra ở backend. Nhật ký thao tác nhạy cảm có người thực hiện và thời điểm. Vận hành cần sao lưu, thử phục hồi và giám sát lỗi API, hàng đợi, thanh toán.
- Chuyển dữ liệu JSON hiện có sang cơ sở dữ liệu mới bằng bước nhập có thể kiểm tra số lượng, liên kết và quyền. Duy trì các route cũ trong thời gian chuyển đổi web, sau đó chuyển theo kế hoạch phiên bản.

## 10. Tiêu chí nghiệm thu

| ID | Tình huống cần đạt |
|---|---|
| AC-01 | Quản lý cơ sở A gọi API với ID lớp cơ sở B và bị từ chối. Phụ huynh không xem được hồ sơ của học sinh chưa liên kết |
| AC-02 | Ghi danh một học sinh vào hai môn. Khi thôi một lớp, lớp còn lại tiếp tục và lịch sử lớp đã nghỉ vẫn truy xuất được |
| AC-03 | Xin nghỉ đang chờ duyệt không đổi điểm danh. Khi được duyệt và học sinh thực tế có mặt, điểm danh có thể chốt **Có mặt** |
| AC-04 | Sau khi chốt **Vắng có phép**, chỉ hiện buổi hợp lệ ở lớp khác. Thử đặt trực tiếp qua API vào buổi cùng lớp, hết chỗ hoặc đã qua giờ đều bị từ chối |
| AC-05 | Hai yêu cầu tranh chỗ cuối chỉ có một đặt chỗ thành công. Phụ huynh và học sinh đặt đồng thời cho cùng buổi gốc chỉ có một đăng ký hiệu lực |
| AC-06 | Đặt chỗ chưa hoàn tất học bù. Sau khi lớp nhận chốt có tham dự, buổi gốc giữ trạng thái vắng và hiển thị đã học bù |
| AC-07 | Học sinh chụp nhiều ảnh trên app, lưu nháp rồi nộp. Giáo viên mở đúng thứ tự ảnh trên web. Phụ huynh xem kết quả khi được công bố |
| AC-08 | Tải lại web hoặc mở lại app giữa lượt thi khôi phục đáp án đã đồng bộ và cùng hạn thi. Hết giờ tự kết thúc. Gửi nộp lặp chỉ có một kết quả |
| AC-09 | Thanh toán một phần cập nhật đúng số còn thiếu. Nhận lại cùng mã giao dịch không ghi thu hai lần. Hoàn tiền giữ liên kết giao dịch gốc |
| AC-10 | Khi gửi Zalo lỗi, phụ huynh vẫn thấy thông báo trong hộp thư. Người ngoài phạm vi mở đường dẫn từ thông báo không xem được nội dung |

## 11. Thứ tự triển khai và chính sách cần chốt

1. **Nền tảng** gồm dữ liệu giao dịch, nhập dữ liệu hiện có, đăng nhập, phân quyền, cơ sở, lớp và ghi danh.
2. **Vận hành** gồm lịch, điểm danh, xin nghỉ, học bù và hộp thư. Kiểm tra cùng một nghiệp vụ trên web và app.
3. **Học tập và thu phí** gồm nộp ảnh, chấm bài, kiểm tra trắc nghiệm, công nợ và xác nhận thanh toán. Bản MVP hoàn thành khi chạy được toàn bộ luồng từ ghi danh đến báo cáo.
4. **Tích hợp** gồm push, Zalo theo mẫu duyệt, thanh toán trực tuyến và đối soát.

Các chính sách cần trung tâm chốt trước khi cấu hình vận hành gồm thời hạn xin nghỉ, số lần và hạn đặt hoặc hủy học bù, phạm vi học bù liên cơ sở, quy tắc tính phí khi vắng hoặc bảo lưu, cách hoàn tiền, nhóm phụ huynh nhận thông báo và thời gian lưu bài nộp. Các mặc định đề xuất trong tài liệu dùng để lập backlog và có thể điều chỉnh theo quyết định của trung tâm.

