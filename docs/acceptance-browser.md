# QA-02 — Browser acceptance

Ngày: 2026-11-12. Kiểm tra thủ công qua browser automation trên API/web riêng tại localhost, SQLite QA mới; mọi tài khoản, học sinh và số tiền bên dưới là dữ liệu giả. Không có dữ liệu production.

## Kết quả quan sát trên web

| Vai trò | Kết quả |
| --- | --- |
| Admin | Có Reports và tab Tuition & debt; thấy 3 khoản thu, tổng 600đ giả lập của 2 cơ sở |
| Manager | Chuyên cần chỉ 2 học sinh lớp A, không có lớp B; công nợ 2 khoản, tổng 300đ |
| Teacher | Chuyên cần 2 học sinh lớp A; published homework 8/10; không có tab công nợ. Mở trực tiếp /finance hiện Access denied |
| Assistant | Chuyên cần 2 học sinh lớp A; không có menu/tab tài chính |
| Parent | Chỉ một con: chuyên cần 1 entry, công nợ 200đ; Inbox 5 tin. Mark all as read đưa badge về 0 |
| Student | Chỉ dữ liệu mình: chuyên cần 1 entry, công nợ 200đ; Inbox vẫn 5 unread sau khi Parent đã đọc toàn bộ |

Đăng xuất bằng UI giữa các vai trò. Kết quả UI này bổ sung ma trận HTTP QA-01, không thay thế kiểm thử backend. Không xem ẩn menu là bằng chứng đủ cho authorization; backend đã có suite kiểm tra truy cập trực tiếp và thu hồi quyền.

## Responsive và lỗi có kiểm soát

- Reports tại viewport 390×844: document scrollWidth=390, bằng innerWidth; không tràn ngang toàn trang. Bảng có vùng cuộn riêng; chưa kiểm tra mọi thiết bị/trình duyệt.
- Chỉ trong process QA, chặn /api/v1/reports/options bằng phản hồi 503, không sửa source ứng dụng. Refresh hiện rõ Report filters could not load, trong khi report attendance vẫn trả về entry và tổng đúng.
- Gỡ lỗi 503, bấm Refresh: lỗi biến mất và tab Tuition & debt xuất hiện lại. Đây là kiểm chứng UI cho bản sửa options/retry của QA-01.
- Viewport được reset sau kiểm tra. API/web QA đã dừng và dữ liệu giả được dọn. Không có thay đổi mã sản phẩm trong QA-02.

## Ảnh kiểm chứng

![Reports sau khi bộ lọc phục hồi, viewport 390×844](qa/reports-mobile.png)

## Giới hạn còn lại

Chưa nghiệm thu browser toàn bộ CRUD, camera/file upload, làm quiz khi mất mạng, hoặc mọi chiều màn hình. Chưa chạy mobile app, test tải, backup/restore môi trường thật, HTTPS hay provider Zalo/push/payment. Không ghi giai đoạn này là production-ready. Kết quả tự động gần nhất vẫn là QA-01: PostgreSQL 59/59, SQLite 55 pass +4 skip; không chạy lại chỉ vì thêm tài liệu/ảnh.

## Kiểm tra lại giao diện tiếng Việt — 2026-12-03

- Chrome headless, API và web riêng trên localhost, SQLite với dữ liệu giả. Sáu vai trò đều mở được màn hình nghỉ học và học bù với các nhãn Yêu cầu xin nghỉ, Học bù và Thông báo bằng tiếng Việt. Tạo phiên qua API để kiểm tra màn hình theo vai trò.
- Giáo viên và trợ giảng bị chặn khi mở trực tiếp trang học phí. Tiêu đề và mô tả từ chối truy cập đã được dịch.
- Bộ kiểm thử API đạt 60, bỏ qua 48 bài dành riêng cho PostgreSQL. Chưa kiểm tra các thao tác thay đổi dữ liệu qua trình duyệt trong đợt này. Bài kiểm thử API có kịch bản duyệt nghỉ, chốt điểm danh và chống đăng ký học bù trùng. Chưa kiểm tra khôi phục trên môi trường triển khai.

## Nghiệm thu luồng xin nghỉ, điểm danh và học bù — 2026-12-03

Chrome headless chạy trên web và API QA localhost với SQLite riêng và dữ liệu giả. Tạo danh mục, lớp, lịch và tài khoản mẫu qua API. Thực hiện bốn thao tác nghiệp vụ qua giao diện tiếng Anh và đối chiếu dữ liệu qua API.

1. Phụ huynh chọn học sinh và buổi học, nhập lý do rồi gửi đơn. Đơn xuất hiện trong danh sách và liên kết đúng buổi gốc.
2. Giáo viên duyệt đơn. Trạng thái lưu là approved, lý do xin nghỉ xuất hiện trên bảng điểm danh.
3. Giáo viên nhập nội dung đã dạy, chọn vắng có phép và chốt điểm danh. API xác nhận buổi học đã chốt và trạng thái là excused.
4. Phụ huynh chọn học bù. Trong dữ liệu thử có một buổi cùng lớp và một buổi ở lớp khác phù hợp. Danh sách chỉ hiện buổi lớp khác. Đăng ký xuất hiện trên web và lưu đúng ID buổi gốc, ID buổi học bù.

Lượt này kiểm tra việc đặt chỗ học bù. Chưa kiểm tra điểm danh tại buổi học bù, Zalo, hoặc khôi phục trên môi trường triển khai. Các thay đổi dữ liệu chỉ diễn ra trong môi trường QA.

### Chốt điểm danh tại buổi học bù

Chạy lại kịch bản trên Chrome với API/SQLite QA riêng, rồi tiếp tục tại lớp nhận học bù. Học sinh hiện trong bảng điểm danh cùng liên kết đăng ký. Giáo viên đánh dấu có mặt và lưu nháp. API vẫn trả đăng ký ở trạng thái booked. Khi chốt điểm danh, API chuyển đăng ký sang completed. Buổi gốc giữ trạng thái vắng có phép và có trạng thái học bù completed. Tài khoản phụ huynh thấy kết quả trên web, còn API trả cùng trạng thái cho tài khoản học sinh. Lượt này dùng giao diện tiếng Anh và chưa thử chốt với trạng thái vắng tại buổi học bù qua giao diện.
