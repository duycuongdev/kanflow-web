# Kanflow Design System (`DESIGN.md`)

> **Hướng thẩm mỹ:** **Notion + Stripe** — sáng, thoáng, dễ tiếp cận, phân cấp thông tin rõ ràng, viền mảnh 1px tinh tế, tương phản cao (`>= 4.5:1`), giữ bản sắc **Kanflow Blue** (`#0052CC` → `#0EA5E9`).

---

## 1. Visual Theme & Atmosphere
- **Light Mode (Mặc định):** Nền trắng tinh & xám ngà dịu mắt kiểu Notion/Stripe (`#FFFFFF`, `#F8FAFC`, `#F1F5F9`), viền mảnh `1px solid #E2E8F0` thay cho bóng đổ nặng.
- **Dark Mode:** Nền xanh đêm sâu sạch sẽ (`#0B1120`, `#0F172A`, `#1E293B`), viền `rgba(255, 255, 255, 0.08)`, tránh dùng đen thuần `#000000`.
- **Cảm giác tương tác:** Mượt, phản hồi tức thì (`150ms–220ms cubic-bezier(0.2, 0.8, 0.2, 1)`), tôn trọng `prefers-reduced-motion`.

---

## 2. Color Palette & Semantic Tokens (MUI `colorSchemes`)

### Light Mode
| Token | Giá trị | Vai trò |
| :--- | :--- | :--- |
| `primary.main` | `#0052CC` | CTA chính, liên kết, điểm nhấn thương hiệu |
| `primary.light` | `#0EA5E9` | Gradient nhấn, trạng thái active nhẹ |
| `primary.dark` | `#0747A6` | Trạng thái hover CTA |
| `secondary.main` | `#4F46E5` | Nhấn phụ cho AI Copilot & Pro badge |
| `background.default` | `#F8FAFC` | Nền trang tổng thể (thoáng, tách biệt card trắng) |
| `background.paper` | `#FFFFFF` | Card, Modal, Sidebar, Popover |
| `text.primary` | `#0F172A` | Tiêu đề & nội dung chính (tương phản cao) |
| `text.secondary` | `#475569` | Mô tả phụ, nhãn cột, metadata |
| `divider` | `#E2E8F0` | Viền card, đường phân cách 1px kiểu Stripe/Notion |
| `success.main` | `#059669` | Hoàn thành, trạng thái đang chạy, mã hợp lệ |
| `warning.main` | `#D97706` | Cảnh báo nhẹ, gói Free quota |
| `error.main` | `#DC2626` | Lỗi form, xóa, hành động nguy hiểm |

### Dark Mode
| Token | Giá trị | Vai trò |
| :--- | :--- | :--- |
| `primary.main` | `#38BDF8` | CTA sáng dễ đọc trên nền tối |
| `secondary.main` | `#818CF8` | AI Copilot & Pro accent |
| `background.default` | `#0B1120` | Nền ứng dụng |
| `background.paper` | `#0F172A` | Card, Modal, Sidebar |
| `text.primary` | `#F8FAFC` | Chữ chính |
| `text.secondary` | `#94A3B8` | Chữ phụ |
| `divider` | `rgba(255, 255, 255, 0.08)` | Viền card tinh tế |

---

## 3. Typography
- **Font chính:** `'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif` (hỗ trợ đầy đủ dấu tiếng Việt, nét hiện đại, thân thiện kiểu Notion/Stripe).
- **Số liệu / Bảng giá / Đồng hồ Pomodoro:** Bắt buộc bật `font-variant-numeric: tabular-nums` để số không bị nhảy ngang khi đếm ngược hoặc đổi đơn vị tiền tệ.
- **Tỷ lệ chữ:**
  - Hero H1: `clamp(2rem, 4vw, 3.25rem)`, `fontWeight: 800`, `letterSpacing: '-0.03em'`, `lineHeight: 1.15`
  - Section H2: `1.75rem–2.25rem`, `fontWeight: 700`, `letterSpacing: '-0.02em'`
  - Card Title: `1rem–1.125rem`, `fontWeight: 700`
  - Body text: `0.9375rem–1rem` (`15px–16px`), `lineHeight: 1.6` (không dùng body nhỏ hơn `12px`)
  - Input trên mobile: tối thiểu `16px` (tránh iOS Safari tự zoom).

---

## 4. Spacing, Radius & Elevation (Phong cách Stripe / Notion)
- **Bo góc thống nhất:**
  - Button / Input / Chip: `8px`–`10px` (`borderRadius: 2`–`2.5` trong MUI)
  - Card / Panel: `12px`–`14px`
  - Modal / Dialog: `16px`
- **Bóng đổ tinh giản:** Ưu tiên `border: 1px solid divider` + bóng đổ cực nhẹ:
  - Card tĩnh: `0 1px 2px rgba(15, 23, 42, 0.04)`
  - Card hover / Popover: `0 8px 24px -4px rgba(15, 23, 42, 0.08)`
  - Modal nổi bật: `0 20px 48px -12px rgba(15, 23, 42, 0.16)`
- **Khoảng thở (Whitespace):** Padding card tối thiểu `16px–24px`, khoảng cách giữa các section Landing/Pricing `64px–96px`.

---

## 5. UX & Accessibility Checklist (Bắt buộc khi sửa UI)
1. **Không dùng Emoji thay cho Icon UI** — dùng SVG/MUI Rounded Icons đồng nhất.
2. **Touch target tối thiểu `44×44px`** cho nút bấm trên mobile; mọi phần tử bấm được phải có `cursor: pointer` và `focus-visible` ring rõ ràng.
3. **Độ tương phản chữ >= 4.5:1** trên cả Light và Dark mode (tránh chữ xám nhạt trên nền xám).
4. **Feedback tức thì:** Nút submit form / thanh toán / AI phải có trạng thái loading rõ, vô hiệu hóa double-click.
5. **Responsive sạch:** Không tràn ngang ở `375px`, `768px`, `1024px`, `1440px`.
