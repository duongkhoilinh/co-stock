import {
  Page,
  Button,
  Toolbar,
  f7,
} from 'framework7-react';
import type { Router } from 'framework7/types';
import { AppNavbar } from '../components/AppNavbar';
import { ItemStatusRowDetail } from '../components/StatusBadge';
import { useInventory } from '../data/InventoryContext';
import { locationKindLabel } from '../utils/labels';
import { hideAppTabbar, showAppTabbar } from '../utils/tabbar';

interface Props {
  f7route: Router.Route;
  f7router: Router.Router;
}

export function ItemDetailPage({ f7route, f7router }: Props) {
  const id = f7route.params.id ?? '';
  const { getItemById, deleteItem, setBorrowStatus } = useInventory();
  const item = getItemById(id);

  const backTab =
    item?.locationKind === 'room'
      ? '/rooms/'
      : item?.locationKind === 'garden'
        ? '/garden/'
        : '/warehouse/';

  const confirmDelete = () => {
    if (!item) return;
    f7.dialog.confirm(`“${item.name}” sẽ bị xóa khỏi danh sách.`, 'Xóa thiết bị?', () => {
      void (async () => {
        try {
          await deleteItem(item.id);
          f7router.back(backTab, { force: true });
        } catch (err) {
          f7.dialog.alert(err instanceof Error ? err.message : 'Không xóa được trên Supabase.');
        }
      })();
    });
  };

  const askBorrow = () => {
    if (!item) return;
    f7.dialog.prompt('Nhập tên người đang mượn', 'Cho mượn', (name) => {
      const trimmed = name.trim();
      if (!trimmed) {
        f7.dialog.alert('Cần nhập tên người mượn.');
        return;
      }
      void (async () => {
        try {
          await setBorrowStatus(item.id, 'borrowed', trimmed);
        } catch (err) {
          f7.dialog.alert(err instanceof Error ? err.message : 'Không cập nhật được trên Supabase.');
        }
      })();
    });
  };

  if (!item) {
    return (
      <Page
        name="item-missing"
        onPageBeforeIn={hideAppTabbar}
        onPageBeforeOut={showAppTabbar}
        onPageBeforeRemove={showAppTabbar}
      >
        <AppNavbar title="Chi tiết" back />
        <div className="ql-page-shell">
          <h1 className="ql-detail-title">Món đã bị xóa</h1>
          <p className="ql-page-intro">Quay lại kho để tiếp tục.</p>
          <Button fill round href="/warehouse/">
            Về kho
          </Button>
        </div>
      </Page>
    );
  }

  return (
    <Page
      name="item-detail"
      className="ql-form-page ql-form-page--tall"
      onPageBeforeIn={hideAppTabbar}
      onPageBeforeOut={showAppTabbar}
      onPageBeforeRemove={showAppTabbar}
    >
      <AppNavbar title="Chi tiết" back />

      <Toolbar bottom className="ql-form-toolbar ql-form-toolbar--stack">
        {item.availability === 'borrowed' ? (
          <Button
            fill
            large
            round
            onClick={() => {
              void (async () => {
                try {
                  await setBorrowStatus(item.id, 'available');
                } catch (err) {
                  f7.dialog.alert(
                    err instanceof Error ? err.message : 'Không cập nhật được trên Supabase.',
                  );
                }
              })();
            }}
          >
            Đánh dấu đã trả
          </Button>
        ) : (
          <Button fill large round onClick={askBorrow}>
            Cho mượn
          </Button>
        )}
        <Button outline large round href={`/item/${item.id}/edit/`}>
          Chỉnh sửa
        </Button>
        <button type="button" className="ql-text-danger" onClick={confirmDelete}>
          Xóa thiết bị
        </button>
      </Toolbar>

      <div className="ql-detail">
        <header className="ql-detail-head">
          {item.photoDataUrl ? (
            <img src={item.photoDataUrl} alt={item.name} className="ql-detail-photo" />
          ) : null}
          <p className="ql-kicker">
            {locationKindLabel[item.locationKind]}
            <span aria-hidden> · </span>
            {item.category}
          </p>
          <h1 className="ql-detail-title">{item.name}</h1>
          <ItemStatusRowDetail item={item} />
        </header>

        {item.availability === 'borrowed' ? (
          <section className="ql-loan-banner" aria-live="polite">
            <div>
              <p className="ql-loan-banner__label">Đang cho mượn</p>
              <p className="ql-loan-banner__who">{item.borrowedBy ?? 'Không rõ'}</p>
            </div>
            <p className="ql-loan-banner__date ql-mono">{item.borrowedAt}</p>
          </section>
        ) : (
          <section className="ql-loan-banner ql-loan-banner--free">
            <div>
              <p className="ql-loan-banner__label">Trạng thái</p>
              <p className="ql-loan-banner__who">Sẵn sàng trong kho</p>
            </div>
          </section>
        )}

        <section className="ql-sheet">
          <div className="ql-sheet__row">
            <span>Vị trí</span>
            <strong>{item.locationLabel}</strong>
          </div>
          <div className="ql-sheet__row">
            <span>Số lượng</span>
            <strong>
              {item.quantity} {item.unit}
            </strong>
          </div>
          <div className="ql-sheet__row">
            <span>Cập nhật</span>
            <strong className="ql-mono">{item.updatedAt}</strong>
          </div>
          {item.notes ? (
            <div className="ql-sheet__row ql-sheet__row--stack">
              <span>Ghi chú</span>
              <strong>{item.notes}</strong>
            </div>
          ) : null}
          {item.tags.length > 0 ? (
            <div className="ql-sheet__row ql-sheet__row--stack">
              <span>Tags</span>
              <div className="ql-tag-row">
                {item.tags.map((tag) => (
                  <span key={tag} className="ql-tag">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </Page>
  );
}
