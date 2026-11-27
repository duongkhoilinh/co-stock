import { useMemo, useState } from 'react';
import { Page, Link } from 'framework7-react';
import { AppNavbar } from '../components/AppNavbar';
import { EmptyState } from '../components/EmptyState';
import { useFood } from '../data/FoodContext';
import type { FoodPlace } from '../types/food';
import {
  foodExpiryLabel,
  foodExpiryStatus,
  foodPlaceDescription,
  foodPlaceLabel,
  foodPlaceOptions,
} from '../utils/food';
import { showAppTabbar } from '../utils/tabbar';

function formatViDate(iso?: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export function FoodPage() {
  const { items, placeCounts } = useFood();
  const [filter, setFilter] = useState<FoodPlace | 'all'>('all');

  const visible = useMemo(
    () => (filter === 'all' ? items : items.filter((item) => item.place === filter)),
    [filter, items],
  );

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

      <div className="ql-page-shell">
        <p className="ql-page-intro">
          Theo dõi tên, công dụng, hạn sử dụng và vị trí lưu (kệ, tủ lạnh, tủ đông…).
        </p>
      </div>

      <div className="ql-loc-rail" role="tablist" aria-label="Lọc theo vị trí">
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'all'}
          className={`ql-loc ql-loc--btn${filter === 'all' ? ' is-active' : ''}`}
          onClick={() => setFilter('all')}
        >
          <p className="ql-loc__count">{items.length} món</p>
          <h3 className="ql-loc__title">Tất cả</h3>
          <p className="ql-loc__desc">Mọi vị trí lưu trữ.</p>
        </button>
        {foodPlaceOptions.map((opt) => (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={filter === opt.value}
            className={`ql-loc ql-loc--btn${filter === opt.value ? ' is-active' : ''}`}
            onClick={() => setFilter(opt.value as FoodPlace)}
          >
            <p className="ql-loc__count">{placeCounts[opt.value as FoodPlace]} món</p>
            <h3 className="ql-loc__title">{opt.label}</h3>
            <p className="ql-loc__desc">{foodPlaceDescription[opt.value as FoodPlace]}</p>
          </button>
        ))}
      </div>

      <div className="ql-section-head">
        <h2>{filter === 'all' ? 'Tất cả món' : foodPlaceLabel[filter]}</h2>
        <span className="ql-muted" style={{ fontSize: '0.85rem' }}>
          {visible.length} món
        </span>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="Chưa có thực phẩm"
          description="Thêm món và ghi hạn sử dụng để khỏi quên."
        />
      ) : (
        <div className="ql-item-stack">
          {visible.map((item) => {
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
                  <p className="ql-item__aside-value ql-mono">{formatViDate(item.expiresAt)}</p>
                  <p
                    className={`ql-item__aside-sub${
                      status === 'expired'
                        ? ' ql-item__aside-sub--warn'
                        : status === 'soon'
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
      )}
    </Page>
  );
}
