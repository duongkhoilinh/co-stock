# Deploy

## Web (khuyến nghị hiện tại)

App là static SPA sau `vite build`.

```bash
npm run build
```

Output: thư mục `dist/`.

### Host gợi ý

| Host | Cách |
| --- | --- |
| Cloudflare Pages | Trỏ root, build `npm run build`, output `dist` |
| Netlify | Tương tự, publish `dist` |
| Vercel | Framework Vite, output mặc định |
| Nginx / VPS | Copy `dist` vào web root |
| GitHub Pages | Cần `base` trong `vite.config` nếu không ở domain root |

### SPA fallback

Mọi route client (`/tabs/...`, `/items/:id`) cần rewrite về `index.html`.

**Netlify** (`public/_redirects` hoặc `netlify.toml`):

```text
/*    /index.html   200
```

**Nginx**:

```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

**Cloudflare Pages**: thêm `public/_redirects` như trên, hoặc rule trong dashboard.

### Checklist deploy

1. `npm run build` thành công
2. Host serve `dist`
3. SPA fallback bật
4. HTTPS (cần cho PWA / camera sau này)
5. Kiểm tra mobile Chrome + Safari: tab, back từ chi tiết món

## Environment

MVP chưa có `.env`. Khi thêm API:

- `VITE_*` cho biến public
- Không commit secret
- Ví dụ: `VITE_API_URL=https://api.example.com`

## Capacitor (sau này — không bắt buộc)

Khi cần app native:

```bash
npm install @capacitor/core @capacitor/cli
npx cap init "Quan Ly Nha Co" com.quanlynhaco.app --web-dir dist
npm install @capacitor/android @capacitor/ios
npm run build
npx cap add android
npx cap add ios
npx cap sync
```

Lưu ý:

- iOS cần macOS + Xcode
- Mỗi lần đổi web UI: `npm run build` rồi `npx cap sync`
- Plugin native (camera, barcode) chỉ hoạt động trong shell Capacitor, không phải trên host web thuần (trừ khi dùng web API tương đương)

## PWA (optional)

Có thể thêm `vite-plugin-pwa` để “Add to Home Screen”. Không thay thế Capacitor nếu cần API native sâu.
