# Styleguide — Luminous Habitat

Living preview: **Tổng quan → Styleguide** hoặc `/styleguide/`.  
UI kit: **Framework7 React** · tokens: `src/theme/variables.css`.

## Hướng visual

**Luminous Habitat** — nhà ở tương lai nhẹ, sáng, sống động.

| Có | Không |
| --- | --- |
| Mist canvas + aurora teal/cyan/lime | Purple / indigo gradient |
| Glass panel, floating dock | Cream + terracotta template |
| Roboto + Roboto Mono | Font stack khác không thống nhất |
| Light / dark switch | Chỉ một mode cứng |
| Signal pulse, rise-in list | Glow tím, multi-shadow chồng |
| Một hero / section | Broadsheet / pill cluster / stat strip trong hero |

## Brand & color

| Token | Hex | Vai trò |
| --- | --- | --- |
| `--ql-brand` | `#0F9D8A` | Primary / CTA |
| `--ql-brand-strong` | `#087A6B` | Text trên soft brand |
| `--ql-signal` | `#8FE03A` | Tab selected, pulse, energy |
| `--ql-cyan` | `#3EC7FF` | Arc highlight, secondary |
| `--ql-ink` | `#071816` | Body |
| `--ql-ink-muted` | `#4D6A64` | Meta |
| `--ql-surface` | `#E7F3F1` | Habitat mist |
| `--ql-danger` | `#E11D48` | Hỏng / lỗi |
| `--ql-warning` | `#D97706` | Cần bảo trì |

Ionic: primary = teal, secondary = cyan.

## Typography

| Role | Font | Dùng |
| --- | --- | --- |
| Display | Roboto | Hero, title món, số lớn |
| Body | Roboto | UI, mô tả, tab |
| Mono | Roboto Mono | Eyebrow, date, token |

## Dark mode

- Toggle: icon moon/sun trên mọi toolbar (`ThemeToggle`)
- State: `ThemeProvider` + `data-theme="light|dark"` trên `<html>`
- Persist: `localStorage['ql-theme']`
- Boot: script trong `index.html` tránh flash sai theme
- Dark tokens: block `html[data-theme='dark']` trong `variables.css`

## Layout patterns

### Page hero (`.ql-hero`)
Một composition: eyebrow + title + 1 câu + optional CTA. Không nhồi stats vào hero.

### Item row (`.ql-item`)
Interactive surface (không phải decorative card): mark initials + title/meta + status + category mono.

### Location rail (`.ql-loc-rail`)
Horizontal snap — mỗi node phòng là một panel ngắn.

### Floating dock
`ion-tab-bar` tối, bo 22px, signal lime khi selected. Content có padding-bottom ~92px.

### Stats
Một hero number tối + 2 panel phụ (khu vực / tình trạng). Không card Ionic mặc định.

## Motion (2–3 intentional)

1. **`ql-rise`** — hero / item / loc / stat vào từ dưới
2. **`ql-pulse`** — chấm eyebrow “live”
3. **Tab selected** — nền signal + lift 1px

Tắt hết khi `prefers-reduced-motion: reduce`.

## Checklist UI

- [ ] Token, không hex rải rác
- [ ] Hero không chứa stats/promo chips
- [ ] List là interactive surfaces
- [ ] Tab dock không che content
- [ ] Mobile ~390px đọc được
