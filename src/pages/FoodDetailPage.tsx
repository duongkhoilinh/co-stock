import { Page, Button, Toolbar, Link, f7 } from 'framework7-react';
import type { Router } from 'framework7/types';
import { AppNavbar } from '../components/AppNavbar';
import { useFood } from '../data/FoodContext';
import {
  foodExpiryLabel,
  foodExpiryStatus,
  foodPlaceLabel,
} from '../utils/food';
import { hideAppTabbar } from '../utils/tabbar';

interface Props {
  f7route: Router.Route;
  f7router: Router.Router;
}

function formatViDate(iso?: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export function FoodDetailPage({ f7route, f7router }: Props) {
  const id = f7route.params.id ?? '';
  const { getById, removeItem, loading } = useFood();
  const item = getById(id);

  const confirmDelete = () => {
    if (!item) return;
    f7.dialog.confirm(`Xóa “${item.name}” khỏi danh sách thực phẩm?`, 'Xóa', () => {
      void (async () => {
        try {
          await removeItem(item.id);
          f7router.back('/food/', { force: true });
        } catch (err) {
          f7.dialog.alert(err instanceof Error ? err.message : 'Không xóa được trên Supabase.');
        }
      })();
    });
  };

  if (loading && !item) {
    return (
      <Page
        name="food-loading"
        onPageBeforeIn={hideAppTabbar}
        onPageAfterIn={hideAppTabbar}
      >
        <AppNavbar slot="fixed" title="Chi tiết" back backHref="/food/" />
        <div className="ql-page-shell">
          <p className="ql-page-intro">Đang tải từ Supabase…</p>
        </div>
      </Page>
    );
  }

  if (!item) {
    return (
      <Page
        name="food-missing"
        onPageBeforeIn={hideAppTabbar}
        onPageAfterIn={hideAppTabbar}
      >
        <AppNavbar slot="fixed" title="Chi tiết" back backHref="/food/" />
        <div className="ql-page-shell">
          <h1 className="ql-detail-title">Không tìm thấy</h1>
          <p className="ql-page-intro">Món này đã bị xóa hoặc không tồn tại.</p>
          <Button fill round href="/food/">
            Về thực phẩm
          </Button>
        </div>
      </Page>
    );
  }

  const status = foodExpiryStatus(item.expiresAt);

  return (
    <Page
      name="food-detail"
      className="ql-form-page ql-form-page--tall"
      onPageBeforeIn={hideAppTabbar}
      onPageAfterIn={hideAppTabbar}
    >
      <AppNavbar
        slot="fixed"
        title="Chi tiết"
        back
        backHref="/food/"
        right={
          <Link
            iconOnly
            iconF7="trash"
            className="ql-nav-btn ql-nav-btn--danger"
            aria-label="Xóa thực phẩm"
            onClick={confirmDelete}
          />
        }
      />

      <Toolbar bottom slot="fixed" className="ql-form-toolbar">
        <Button
          fill
          large
          round
          className="ql-form-footer__btn"
          href={`/food/${item.id}/edit/`}
        >
          Chỉnh sửa
        </Button>
      </Toolbar>

      <div className="ql-detail">
        <header className="ql-detail-head">
          <p className="ql-kicker">{foodPlaceLabel[item.place]}</p>
          <h1 className="ql-detail-title">{item.name}</h1>
          <span
            className={`ql-chip ${
              status === 'expired'
                ? 'ql-chip--danger'
                : status === 'soon'
                  ? 'ql-chip--warn'
                  : 'ql-chip--ok'
            }`}
          >
            {foodExpiryLabel(item.expiresAt)}
          </span>
        </header>

        <section className="ql-sheet" aria-label="Thông tin thực phẩm">
          {item.purpose ? (
            <div className="ql-sheet__row">
              <span>Công dụng</span>
              <strong>{item.purpose}</strong>
            </div>
          ) : null}
          <div className="ql-sheet__row">
            <span>Hạn sử dụng</span>
            <strong className="ql-mono">
              {item.expiresAt ? formatViDate(item.expiresAt) : 'Không hết hạn'}
            </strong>
          </div>
          <div className="ql-sheet__row">
            <span>Vị trí</span>
            <strong>{foodPlaceLabel[item.place]}</strong>
          </div>
          <div className="ql-sheet__row">
            <span>Cập nhật</span>
            <strong className="ql-mono">{formatViDate(item.updatedAt)}</strong>
          </div>
          {item.note ? (
            <div className="ql-sheet__row ql-sheet__row--stack">
              <span>Ghi chú</span>
              <strong>{item.note}</strong>
            </div>
          ) : null}
        </section>
      </div>
    </Page>
  );
}
