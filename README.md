# Anubis GearCheck

**Test Your Gear. Know Your Hardware.**

Bộ công cụ kiểm tra thiết bị ngoại vi máy tính trực tuyến (`https://gear.anubis.id.vn`) — chạy 100% trên trình duyệt, không cần cài đặt, không cần tài khoản, không gửi dữ liệu kiểm tra lên máy chủ.

> **Online PC Hardware Testing Toolkit** — 100% client-side browser diagnostics for Display, Keyboard, and Mouse. Zero installation, zero account, zero telemetry.

---

## Tính năng chính (V1.0)

### 1. Display Test (`/display`)
Hợp nhất đầy đủ 18 mục kiểm tra trong 5 nhóm thông qua một bộ xử lý hiển thị Fullscreen dùng chung:
- **Pixel:** Dead Pixel Test, Stuck Pixel Test (kèm tùy chọn nhấp nháy màu có khuyến cáo trung thực).
- **Color:** RGB + CMY, White Screen, Black Screen, Gray Screen, Color Uniformity.
- **Image Quality:** Gradient (banding), Contrast, Brightness, Gamma, Sharpness.
- **Physical:** Viewing Angle, Backlight Bleed, Aspect Ratio & Geometry.
- **Motion & Info:** Screen Resolution / DPR, Refresh Rate (ước tính qua `requestAnimationFrame`), Response / Motion Test.

### 2. Keyboard Test (`/keyboard`)
- **Basic:** Nhận diện `keydown` / `keyup` theo `event.code` & `event.key`, phân biệt 3 trạng thái màu (`Chưa bấm` / `Đang giữ` / `Đã nhả`), Key Counter, Key History, tự động xóa trạng thái khi mất focus (`blur`) để tránh kẹt phím giả.
- **Multi-Key:** N-Key Rollover, Ghosting Test, Stuck Key Test, Double Press / Chatter Test (ngưỡng ms tùy chỉnh), Response Time.
- **Key Groups & Layout:** WASD, Arrows, F1–F12, Numpad, Modifiers, hướng dẫn kiểm tra `Fn` gián tiếp, chuyển đổi `ANSI (Full / TKL / 60%)` / `ISO` và nhãn `Windows / Mac`, nhắc tắt Unikey/EVKey.

### 3. Mouse Test (`/mouse`)
- **Buttons:** Mô hình chuột SVG tương tác (Left, Right, Middle, Back, Forward), hỗ trợ 3 nút / 5 nút / nhận diện nút phụ tùy chỉnh.
- **Click Analysis:** Click Counter, Double Click Test (ngưỡng ms điều chỉnh được), Click Interval, Click Rate (CPS).
- **Scroll:** Scroll Up / Down, Scroll Jump Detector (phát hiện cuộn ngược bất thường).
- **Movement & Performance:** Theo dõi quỹ đạo/tọa độ, Drag & Drop Test, Polling Rate (ước tính Hz, khoảng cách TB, độ ổn định), DPI Estimation (nhập quãng đường đo thực tế bằng thước).

### 4. Full Gear Check (`/full-test`)
- Quy trình kiểm tra tổng hợp 4 bước: **Display → Keyboard → Mouse → Final Report**.
- Phân tách rõ **kết quả hệ thống đo tự động** và **kết quả người dùng xác nhận bằng mắt**.
- Hỗ trợ xuất báo cáo **PDF / In trực tiếp** từ trình duyệt và lưu lịch sử cục bộ (opt-in `localStorage`).

---

## Công nghệ sử dụng

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router
- **Testing:** Vitest, Testing Library, Playwright
- **Hosting:** Cloudflare Workers (Static Assets SPA) — `gear.anubis.id.vn`
- **UI & i18n:** Dark-first Technical UI (có nút chuyển Sáng/Tối), song ngữ Tiếng Việt (mặc định) & English.

---

## Cài đặt & Chạy trên máy (Local Development)

```bash
# Cài đặt dependencies
npm install

# Chạy môi trường phát triển
npm run dev

# Kiểm tra TypeScript
npm run typecheck

# Chạy Unit Tests (Vitest)
npm run test

# Build bản production
npm run build

# Chạy E2E Tests (Playwright)
npm run test:e2e
```

---

## Triển khai lên Cloudflare Workers

Cấu hình triển khai nằm tại `wrangler.jsonc` (Cloudflare Workers Static Assets với `not_found_handling: "single-page-application"`).

- **Khuyến nghị:** Kết nối repository `iloilee/gearcheck` trực tiếp trong Cloudflare Dashboard (Workers Builds) và gắn Custom Domain `gear.anubis.id.vn`.
- **Hoặc triển khai thủ công qua CLI:**
  ```bash
  npm run build
  npx wrangler login
  npx wrangler deploy
  ```

---

## Quyền riêng tư & Bảo mật

- Toàn bộ sự kiện bàn phím, chuột và thông tin hiển thị chỉ được xử lý cục bộ trong trình duyệt.
- Không thu thập nội dung gõ phím, không theo dõi nền, không gửi telemetry về server.
- Không tự ý kích hoạt Fullscreen hoặc Pointer Lock khi chưa có thao tác của người dùng.
