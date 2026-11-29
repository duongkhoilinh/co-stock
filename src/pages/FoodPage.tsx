import { Page, Link } from 'framework7-react';
import { AppNavbar } from '../components/AppNavbar';
import { EmptyState } from '../components/EmptyState';
import { useFood } from '../data/FoodContext';
import {
  foodExpiryLabel,
  foodExpiryStatus,
  foodPlaceLabel,
} from '../utils/food';
import { showAppTabbar } from '../utils/tabbar';

function formatViDate(iso?: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export function FoodPage() {
  const { items, loading, error, refresh } = useFood();

  return (
    <Page name="food" onPageBeforeIn={showAppTabbar} onPageAfterIn={showAppTabbar}>
      <AppNavbar
        slot="fixed"
        title="Thực phẩm"
        right={
          <Link
            href="/food/new/"
            iconF7="plus"
            iconOnly
            className="ql-nav-btn"
            aria-label="Thêm thực phẩm"
          />
        }
      />

      <div className="ql-section-head">
        <h2>Tất cả món</h2>
        <span className="ql-muted" style={{ fontSize: '0.85rem' }}>
          {loading ? 'Đang tải…' : `${items.length} món`}
        </span>
      </div>

      {error ? (
        <div className="ql-page-shell">
          <p className="ql-form-error">{error}</p>
          <Link href="#" className="ql-text-link" onClick={() => void refresh()}>
            Thử lại
          </Link>
        </div>
      ) : null}

      {!error && loading && items.length === 0 ? (
        <div className="ql-page-shell">
          <p className="ql-page-intro">Đang tải từ Supabase…</p>
        </div>
      ) : null}

      {!error && !loading && items.length === 0 ? (
        <EmptyState
          title="Chưa có thực phẩm"
          description="Thêm món và ghi hạn sử dụng để khỏi quên."
        />
      ) : null}

      {items.length > 0 ? (
        <div className="ql-item-stack">
          {items.map((item) => {
            const status = foodExpiryStatus(item.expiresAt);
            return (
              <Link
                key={item.id}
                href={`/food/${item.id}/`}
                className={`ql-item ql-food-item${
                  status === 'expired'
                    ? ' ql-food-item--expired'
                    : status === 'soon'
                      ? ' ql-food-item--soon'
                      : ''
                }`}
              >
                <div className="ql-food-item__mark" data-place={item.place} aria-hidden>
                  {foodPlaceLabel[item.place].slice(0, 1)}
                </div>
                <div className="ql-item__body">
                  <h2 className="ql-item__title">{item.name}</h2>
                  {item.purpose ? <p className="ql-item__meta">{item.purpose}</p> : null}
                  <p className="ql-food-item__place">{foodPlaceLabel[item.place]}</p>
                </div>
                <div className="ql-item__aside">
                  <p className="ql-item__aside-value ql-mono">
                    {item.expiresAt ? formatViDate(item.expiresAt) : '—'}
                  </p>
                  <p
                    className={`ql-item__aside-sub${
                      status === 'expired' || status === 'soon'
                        ? ' ql-item__aside-sub--warn'
                        : ' ql-item__aside-sub--ok'
                    }`}
                  >
                    {foodExpiryLabel(item.expiresAt)}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      ) : null}
    </Page>
  );
}
