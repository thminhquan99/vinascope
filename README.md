# Phân tích hành vi khách hàng · Bản mẫu HTML tĩnh

## Khởi chạy

```bash
./start.sh          # tự mở trình duyệt tại http://localhost:5173
# hoặc
npm start           # node scripts/serve.js, không cần cài gói nào
npm run demo        # mở thẳng dashboard, bỏ qua đăng nhập
```

Cũng có thể mở thẳng `index.html` bằng trình duyệt.

Luồng: Đăng nhập (tài khoản demo đã điền sẵn → "Dùng mã demo") → Chọn mục & chỉ số → Chọn nguồn → Phạm vi & tham số → Xác nhận → Giả lập thu thập (Step Functions, 11 nguồn, nhật ký CloudWatch, gắn nhãn trực tiếp) → Dashboard.

Mở thẳng dashboard: `index.html?demo=1#/app/overview`

Phím tắt: ⌘K / Ctrl+K để tìm nhanh trang, gợi ý, nguồn, hành vi.

Toàn bộ số liệu là dữ liệu mô phỏng (MP) có cài sẵn tình huống T1–T8 theo bản phân tích 4 mục.
Không dùng control gốc của trình duyệt (select, checkbox, date, title tooltip): mọi control và chart (SVG) đều tự viết.

Cấu trúc:
- `assets/css/app.css` giao diện
- `assets/js/data.js` dữ liệu mô phỏng: 35 hành vi, 11 nguồn, 8 tình huống, 6 gợi ý
- `assets/js/ui.js` bộ component (dropdown, segmented, checkbox, toggle, slider, stepper, modal, drawer, toast, tooltip)
- `assets/js/charts.js` chart SVG: line, bar, histogram, hbar có khoảng tin cậy, diverging, donut, funnel, heatmap, scatter, flow, sparkline, ring
- `assets/js/app.js` đăng nhập, wizard, giả lập thu thập, ⌘K
- `assets/js/dash.js` dashboard và các trang

## Deploy lên Vercel

Đây là trang tĩnh, Vercel chỉ cần phục vụ thẳng các file trong thư mục gốc. Server chạy máy (`scripts/serve.js`) nằm trong `.vercelignore` nên Vercel không biến nó thành hàm Node.
