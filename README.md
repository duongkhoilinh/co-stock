# Quản Lý Nhà Cỏ

Web app quản lý thiết bị, dụng cụ nhà kho, đồ trong nhà và đồ làm vườn.

Stack: **Vite + React 19 + Framework7 React** (web-first, UI giống app mobile).

## Chạy local

```bash
npm install
npm run dev
```

## Scripts

| Lệnh | Mục đích |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | Typecheck + build → `dist/` |
| `npm run preview` | Xem bản build |
| `npm run lint` | ESLint |

## Tính năng

- Tab: Kho / Nhà / Vườn / Tổng quan
- CRUD thiết bị (tạo / sửa / xóa), persist `localStorage`
- Trạng thái **đang cho mượn** + tên người mượn
- **Chụp / chọn ảnh** thiết bị → AI nhận diện → tự điền tên, danh mục, tag (nhập tay nếu không chắc)
- Dark mode switch
- Living styleguide: `/styleguide/`

## AI nhận diện ảnh

1. Copy `.env.example` → `.env`
2. Điền `VITE_OPENAI_API_KEY` (OpenAI hoặc endpoint tương thích)
3. Restart `npm run dev`

Không có key vẫn thêm món bình thường bằng nhập tay.

## Docs

- [Architecture](docs/architecture.md)
- [Styleguide](docs/styleguide.md)
- [Deploy](docs/deploy.md)
- [Contributing](docs/contributing.md)

## Deploy

```bash
npm run build
```

Host thư mục `dist/` (SPA fallback → `index.html`).
