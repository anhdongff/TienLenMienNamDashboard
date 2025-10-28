# 🎮 Dự án web quản trị game đánh bài online

Dự án **Web quản trị game đánh bài** được phát triển trong khuôn khổ môn học *Project 1* tại Trường Đại học Giao thông Vận tải. 

Mục tiêu của dự án là xây dựng hệ thống quản trị game đánh bài online cho phép quản trị viên dễ dàng quản lý người chơi, nội dung sự kiện và các giao dịch tài chính trong game, góp phần tối ưu hoạt động vận hành và nâng cao trải nghiệm người dùng.

---

## 🚀 Tính năng chính
- 👥 **Quản lý người chơi**  
  - Hiển thị danh sách người chơi trong hệ thống  
  - Xem chi tiết thông tin và lịch sử hoạt động  
  - Thực hiện thao tác khóa/mở tài khoản, chỉnh sửa thông tin  

- 📦 **Quản lý nội dung game**  
  - **Event – Sự kiện:** Tạo, chỉnh sửa, xóa và quản lý các sự kiện trong game  
  - **Mã quà tặng (Giftcode):** Tạo và phân phối giftcode cho người chơi, theo dõi lượt sử dụng  

- 💬 **Chăm sóc khách hàng**  
  - Tiếp nhận và xử lý yêu cầu hỗ trợ từ người chơi  
  - Gửi phản hồi và theo dõi tình trạng xử lý yêu cầu  

- 🧑‍💼 **Quản lý tài khoản quản trị**  
  - Thêm, phân quyền và chỉnh sửa tài khoản admin  
  - Đảm bảo an toàn thông tin và phân cấp quyền truy cập phù hợp  

- 💰 **Quản lý tài chính**  
  - Theo dõi giao dịch nạp – rút xu trong hệ thống  
  - Xem báo cáo, thống kê doanh thu và lịch sử tài chính  

- 🧾 **Thông tin cá nhân**  
  - Cập nhật thông tin cá nhân, mật khẩu và ảnh đại diện của quản trị viên  

- 🌙 Giao diện dark mode thân thiện và responsive

---

## 🛠️ Công nghệ sử dụng
### 🖥️ Frontend:
- **Ant Design Pro** – bộ khung React chuyên dụng cho trang quản trị, cung cấp sẵn giao diện, layout và các thành phần UI hiện đại  
- **ReactJS** – thư viện xây dựng giao diện người dùng  
- **UmiJS** – framework hỗ trợ routing, plugin và quản lý cấu trúc dự án Ant Design Pro  
- **Ant Design** – thư viện UI với hệ thống component mạnh mẽ, nhất quán  
- **Axios / Fetch API** – giao tiếp với backend (Firebase)  

### ☁️ Backend:
- **Firebase**  
  - **Firebase Authentication** – xác thực người dùng quản trị  
  - **Cloud Firestore** – lưu trữ dữ liệu người chơi, phòng chơi, giftcode, v.v.  
  - **Firebase Storage** – quản lý và lưu trữ hình ảnh, tài liệu  
  - **Firebase Hosting** – triển khai và vận hành ứng dụng web  

---

## ⚙️ Hướng dẫn cài đặt và chạy dự án

### 🧩 1. Yêu cầu hệ thống
- **Node.js** >= 18.x (đề xuất: **v22.19.0**)  
- **npm** >= 9.x  
- Kết nối Internet để sử dụng các dịch vụ của Firebase  

---

### 📦 2. Clone dự án
```bash
git clone https://github.com/Tuanngoc21/tienLenmn.git
cd tienLenmn
```
### 🔧 3. Cài đặt dependencies
```bash
npm install
```
### 🚀 4. Chạy dự án
```bash
npm start
```