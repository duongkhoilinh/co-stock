# Architecture

## Stack

| Lớp | Lựa chọn |
| --- | --- |
| Bundler | Vite |
| UI / navigation | Framework7 React (iOS theme) |
| Language | TypeScript |
| State | React Context (`InventoryProvider`, `ThemeProvider`) |
| Persist | `localStorage` |

## App shell

```text
F7 App
└─ Views (tabs)
   ├─ Toolbar tabbar: Kho / Nhà / Vườn / Tổng quan
   ├─ View #view-warehouse → /warehouse/
   ├─ View #view-rooms → /rooms/
   ├─ View #view-garden → /garden/
   └─ View #view-stats → /stats/
```

Detail / form / styleguide push trên view hiện tại:

- `/item/new/`
- `/item/:id/`
- `/item/:id/edit/`
- `/styleguide/`

Routes: `src/routes.ts`.

## Domain

```ts
InventoryItem {
  condition: 'good' | 'needs_care' | 'broken'
  availability: 'available' | 'borrowed'
  borrowedBy?, borrowedAt?
  ...
}
```

CRUD: `src/data/InventoryContext.tsx` · key `ql-inventory-v1`.

## Theme

- Custom tokens: `src/theme/variables.css` (`data-theme` + F7 `darkMode`)
- Toggle: moon/sun trên navbar
