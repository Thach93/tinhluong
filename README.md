# Hệ Thống Tính Lương MB Bank - Phiên Bản Cải Tiến

## 🚀 Các Tính Năng Đã Cải Tiến

### 1. ✅ Sửa Lỗi Logic Tăng Ca & Thay Đổi Thứ Tự
- **Thứ tự logic mới**: Khoảng Thời Gian → Quản Lý Lịch Làm Việc → Quản Lý Tăng Ca & Cơm
- **Khi công ty cho nghỉ thì tăng ca bị trừ đi -1**: Đã sửa logic tính toán để khi có ngày công ty cho nghỉ, số ngày tăng ca sẽ bị trừ đi tương ứng
- **Tính toán chính xác hơn**: Tăng ca chỉ được tính cho những ngày thực sự làm việc (không tính ngày nghỉ, nửa buổi, công ty cho nghỉ)

### 2. 🎨 Cải Thiện Giao Diện Lịch Làm Việc
- **Màu sắc mới**: Sử dụng màu sắc tương phản rõ ràng hơn, dễ phân biệt
- **Viền đậm**: Thêm viền 2px với màu sắc phù hợp cho từng loại ngày
- **Typography**: Cải thiện font weight và opacity cho text
- **Legend đẹp hơn**: Thêm background, padding và hiệu ứng hover cho legend

### 3. 📊 Hiển Thị Kết Quả Đẹp Hơn
- **Grid layout**: Sử dụng CSS Grid để hiển thị thông tin theo cột, dễ đọc hơn
- **Icons**: Thêm icons FontAwesome cho từng mục thông tin
- **Card design**: Mỗi mục thông tin được hiển thị như một card riêng biệt
- **Highlight items**: Các mục quan trọng được highlight với màu sắc đặc biệt
- **Hover effects**: Thêm hiệu ứng hover và shadow cho các card
- **Responsive**: Tự động điều chỉnh layout trên thiết bị di động
- **Tổng kết giờ làm việc**: Hiển thị rõ ràng tổng giờ và ngày làm việc

### 4. 💾 Lưu & Load Cấu Hình Lương
- **Auto-save**: Tự động lưu cấu hình khi người dùng thay đổi giá trị
- **Auto-load**: Tự động tải cấu hình đã lưu khi trang được tải
- **Thông báo**: Hiển thị thông báo khi lưu/load thành công
- **Persistent storage**: Sử dụng localStorage để lưu trữ dài hạn
- **Cấu hình đầy đủ**: Có thể chỉnh sửa tất cả thông số lương, phạt, thưởng

## 🔧 Cách Sử Dụng

### Chế Độ Chỉnh Sửa
1. Bật "Chế độ chỉnh sửa" ở header
2. Điều chỉnh các thông số lương theo nhu cầu:
   - Lương giờ ngày thường: 24,000 VND/giờ
   - Lương giờ tăng ca: 36,000 VND/giờ
   - Lương giờ Chủ Nhật: 48,000 VND/giờ
   - Phụ cấp cố định, tiền cơm
   - Thưởng chuyên cần và các mức phạt
   - Thưởng Chủ Nhật các mức
3. Cấu hình sẽ tự động được lưu
4. Khi tải lại trang, cấu hình sẽ được khôi phục

### Tính Lương
1. Chọn khoảng thời gian tính lương
2. Nhập các ngày nghỉ, nửa buổi, tăng ca
3. Click "Tính Lương & Thưởng"
4. Xem kết quả chi tiết với giao diện đẹp

### Lịch Làm Việc
1. Lịch hiển thị với màu sắc rõ ràng
2. Legend giải thích ý nghĩa từng màu
3. Có thể lưu ảnh lịch làm việc

## 🎯 Các Loại Ngày Trong Lịch

- **🔵 Ngày làm việc**: Xanh dương - Làm đủ 8 giờ
- **🟠 Nửa buổi**: Cam - Sáng (4.5h) hoặc Chiều (3.5h)
- **🔴 Nghỉ có phép**: Đỏ - Nghỉ có phép
- **🟤 Nghỉ không phép**: Đỏ đậm - Nghỉ không phép
- **🟢 Công ty cho nghỉ**: Xanh lá - Công ty cho nghỉ
- **🔵 Chủ Nhật làm**: Xanh dương - Chủ Nhật làm việc
- **🟣 Chủ Nhật nghỉ**: Tím - Chủ Nhật nghỉ
- **🟡 Ngày lễ**: Vàng - Ngày lễ quốc gia

## 📱 Responsive Design

- **Desktop**: Hiển thị đầy đủ với grid layout
- **Tablet**: Tự động điều chỉnh cột
- **Mobile**: Chuyển về layout 1 cột, tối ưu cho màn hình nhỏ

## 🚀 Công Nghệ Sử Dụng

- **Frontend**: HTML5, CSS3, JavaScript ES6+
- **Icons**: FontAwesome 6.4.0
- **Fonts**: Inter (Google Fonts)
- **Storage**: LocalStorage API
- **Screenshot**: html2canvas

## 📝 Ghi Chú

- Tất cả cấu hình được lưu trong localStorage của trình duyệt
- Có thể xóa dữ liệu bằng cách xóa localStorage
- Hỗ trợ tất cả trình duyệt hiện đại
- Không cần cài đặt thêm dependencies

---

**Phiên bản**: 2.0.0  
**Cập nhật cuối**: Tháng 12, 2024  
**Tác giả**: MB Bank Development Team 