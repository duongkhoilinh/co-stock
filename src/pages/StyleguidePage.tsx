import { Page, Button } from 'framework7-react';
import { AppNavbar } from '../components/AppNavbar';
import { StatusBadge } from '../components/StatusBadge';
import { ThemeToggle } from '../components/ThemeToggle';
import { useTheme } from '../theme/ThemeContext';
import { hideAppTabbar, showAppTabbar } from '../utils/tabbar';

const swatches = [
  { name: 'Brand', token: '--ql-brand', value: '#006D5B' },
  { name: 'Brand mid', token: '--ql-brand-mid', value: '#0A8A74' },
  { name: 'Brand soft', token: '--ql-brand-soft', value: '#E6F4F0' },
  { name: 'Ink', token: '--ql-ink', value: '#1C2422' },
  { name: 'Muted', token: '--ql-ink-muted', value: '#7A8783' },
  { name: 'Surface', token: '--ql-surface', value: '#F4F6F8' },
  { name: 'Sheet', token: '--ql-sheet-bg', value: '#FFFFFF' },
  { name: 'Danger', token: '--ql-danger', value: '#E11D48' },
];

export function StyleguidePage() {
  const { theme } = useTheme();

  return (
    <Page
      name="styleguide"
      onPageBeforeIn={hideAppTabbar}
      onPageBeforeOut={showAppTabbar}
      onPageBeforeRemove={showAppTabbar}
    >
      <AppNavbar title="Styleguide" back />

      <div className="ql-page-shell">
        <section className="ql-hero">
          <h1 className="ql-section-title">Finora soft UI</h1>
          <p className="ql-page-intro">
            Emerald hero, mint actions, white cards. Theme: <strong>{theme}</strong>.
          </p>
        </section>
      </div>

      <section className="ql-balance">
        <p className="ql-balance__label">Sample balance card</p>
        <p className="ql-balance__value">24</p>
        <div className="ql-balance__meta">
          <div className="ql-balance__stat">
            <span>Ready</span>
            <strong>18</strong>
          </div>
          <div className="ql-balance__stat">
            <span>Borrowed</span>
            <strong>6</strong>
          </div>
        </div>
      </section>

      <section className="ql-panel ql-glass">
        <p className="ql-eyebrow">Color</p>
        <div className="ql-swatch-grid">
          {swatches.map((swatch) => (
            <article key={swatch.token} className="ql-swatch">
              <div className="ql-swatch__color" style={{ background: swatch.value }} />
              <div className="ql-swatch__meta">
                <strong>{swatch.name}</strong>
                <span>{swatch.value}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="ql-panel ql-glass">
        <p className="ql-eyebrow">Status</p>
        <div className="ql-chip-row">
          <StatusBadge condition="good" />
          <StatusBadge condition="needs_care" />
          <StatusBadge condition="broken" />
          <span className="ql-chip ql-chip--borrow">Đang cho mượn</span>
          <span className="ql-chip ql-chip--neutral">Sẵn sàng</span>
        </div>
      </section>

      <section className="ql-panel ql-glass">
        <p className="ql-eyebrow">Actions</p>
        <div className="ql-hero__actions">
          <Button fill round>
            Thêm thiết bị
          </Button>
          <ThemeToggle />
        </div>
      </section>
    </Page>
  );
}
