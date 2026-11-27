import { Page, Button, Link } from 'framework7-react';
import { AppNavbar } from '../components/AppNavbar';
import { useInventory } from '../data/InventoryContext';
import { availabilityLabel, conditionLabel, locationKindLabel } from '../utils/labels';
import { showAppTabbar } from '../utils/tabbar';

function pct(part: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((part / total) * 100);
}

export function StatsPage() {
  const { items } = useInventory();
  const total = items.length;
  const borrowed = items.filter((i) => i.availability === 'borrowed').length;
  const available = total - borrowed;
  const byKind = {
    warehouse: items.filter((i) => i.locationKind === 'warehouse').length,
    room: items.filter((i) => i.locationKind === 'room').length,
    garden: items.filter((i) => i.locationKind === 'garden').length,
  };
  const byCondition = {
    good: items.filter((i) => i.condition === 'good').length,
    needs_care: items.filter((i) => i.condition === 'needs_care').length,
    broken: items.filter((i) => i.condition === 'broken').length,
  };

  return (
    <Page name="stats" onPageBeforeIn={showAppTabbar} onPageAfterIn={showAppTabbar}>
      <AppNavbar slot="fixed" title="Tổng quan" />

      <div className="ql-page-shell">
        <p className="ql-page-intro">Nhìn nhanh số lượng theo khu vực và tình trạng.</p>
        <div className="ql-hero__actions">
          <Button fill round href="/item/new/">
            Thêm thiết bị
          </Button>
          <Button outline round href="/categories/">
            Danh mục
          </Button>
          <Button outline round href="/locations/">
            Vị trí
          </Button>
          <Link href="/styleguide/" className="ql-text-link">
            Styleguide
          </Link>
        </div>
      </div>

      <div className="ql-stat-grid">
        <article className="ql-stat ql-stat--hero">
          <p className="ql-stat__label">Tổng món</p>
          <p className="ql-stat__value">{total}</p>
        </article>

        <article className="ql-stat">
          <p className="ql-stat__label">{availabilityLabel.available}</p>
          <p className="ql-stat__value" style={{ fontSize: '1.75rem' }}>
            {available}
          </p>
        </article>

        <article className="ql-stat">
          <p className="ql-stat__label">{availabilityLabel.borrowed}</p>
          <p className="ql-stat__value" style={{ fontSize: '1.75rem' }}>
            {borrowed}
          </p>
        </article>

        <article className="ql-stat ql-stat--wide">
          <p className="ql-stat__label">Theo khu vực</p>
          <div className="ql-goal">
            <div className="ql-goal__top">
              <strong>{locationKindLabel.warehouse}</strong>
              <span>
                {byKind.warehouse}/{total} · {pct(byKind.warehouse, total)}%
              </span>
            </div>
            <div className="ql-progress">
              <div className="ql-progress__bar" style={{ width: `${pct(byKind.warehouse, total)}%` }} />
            </div>
          </div>
          <div className="ql-goal">
            <div className="ql-goal__top">
              <strong>{locationKindLabel.room}</strong>
              <span>
                {byKind.room}/{total} · {pct(byKind.room, total)}%
              </span>
            </div>
            <div className="ql-progress">
              <div className="ql-progress__bar" style={{ width: `${pct(byKind.room, total)}%` }} />
            </div>
          </div>
          <div className="ql-goal">
            <div className="ql-goal__top">
              <strong>{locationKindLabel.garden}</strong>
              <span>
                {byKind.garden}/{total} · {pct(byKind.garden, total)}%
              </span>
            </div>
            <div className="ql-progress">
              <div className="ql-progress__bar" style={{ width: `${pct(byKind.garden, total)}%` }} />
            </div>
          </div>
        </article>

        <article className="ql-stat ql-stat--wide">
          <p className="ql-stat__label">Tình trạng vật lý</p>
          <ul className="ql-stat__rows">
            <li>
              <span>{conditionLabel.good}</span>
              <strong>{byCondition.good}</strong>
            </li>
            <li>
              <span>{conditionLabel.needs_care}</span>
              <strong>{byCondition.needs_care}</strong>
            </li>
            <li>
              <span>{conditionLabel.broken}</span>
              <strong>{byCondition.broken}</strong>
            </li>
          </ul>
        </article>
      </div>
    </Page>
  );
}
