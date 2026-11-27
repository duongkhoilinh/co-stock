# Contributing

## Quy ước code

- TypeScript strict; tránh `any`.
- Component function, đặt tên PascalCase file page/component.
- Data/domain types nằm `src/types`, không nhét interface rải page.
- UI màu/spacing lấy từ `src/theme/variables.css` hoặc Ionic color props.
- Prefer Ionic primitives (`IonList`, `IonItem`, `IonButton`) trước custom HTML phức tạp.

## Thêm màn hình

1. Tạo page trong `src/pages/`.
2. Bọc `IonPage` + `IonHeader`/`IonToolbar` + `IonContent`.
3. Đăng ký route trong `App.tsx` hoặc `TabsLayout.tsx`.
4. Nếu tab mới: thêm `IonTabButton` + icon `ionicons`.

## Thêm field inventory

1. Cập nhật `InventoryItem` trong `src/types/inventory.ts`.
2. Cập nhật mock `src/data/mockItems.ts`.
3. Hiển thị ở list/detail + label trong `src/utils/labels.ts` nếu cần.

## Styleguide

Đổi token → cập nhật **cả hai**:

- `src/theme/variables.css`
- `docs/styleguide.md`
- Living page `StyleguidePage` nếu thêm swatch/pattern mới

## PR checklist

- [ ] `npm run build` pass
- [ ] UI ổn ~390px width
- [ ] Không hardcode màu lệch token
- [ ] Docs cập nhật nếu đổi architecture / deploy / visual
