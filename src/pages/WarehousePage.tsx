import { useMemo, useState } from 'react';
import { Page, Link, Icon } from 'framework7-react';
import { ItemList } from '../components/ItemList';
import { ThemeToggle } from '../components/ThemeToggle';
import { useInventory } from '../data/InventoryContext';
import { showAppTabbar } from '../utils/tabbar';

export function WarehousePage() {
  const { items, getItemsByKind, loading, error, refresh } = useInventory();
  const [query, setQuery] = useState('');

  const warehouseAll = useMemo(() => getItemsByKind('warehouse'), [getItemsByKind]);
  const warehouseItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return warehouseAll;
    return warehouseAll.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.borrowedBy?.toLowerCase().includes(q) ||
        item.tags.some((tag) => tag.toLowerCase().includes(q)),
    );
  }, [warehouseAll, query]);

  const borrowed = items.filter((i) => i.availability === 'borrowed').length;
  const available = items.length - borrowed;

  return (
    <Page name="warehouse" onPageBeforeIn={showAppTabbar} onPageAfterIn={showAppTabbar}>
      <header className="ql-greet">
        <div className="ql-greet__copy">
          <p className="ql-greet__hi">Xin chào</p>
          <h1 className="ql-greet__name">Nhà Cỏ</h1>
        </div>
        <div className="ql-greet__actions">
          <ThemeToggle chip />
          <Link href="/item/new/?kind=warehouse" className="ql-add-btn" aria-label="Thêm món">
            <Icon f7="plus" />
            <span>Thêm</span>
          </Link>
        </div>
      </header>

      {loading ? <p className="ql-page-intro">Đang tải từ Supabase…</p> : null}
      {error ? (
        <p className="ql-form-error">
          {error}{' '}
          <button type="button" className="ql-text-danger" onClick={() => void refresh()}>
            Thử lại
          </button>
        </p>
      ) : null}

      <section className="ql-balance" aria-label="Tổng quan">
        <p className="ql-balance__label">Tổng món đang theo dõi</p>
        <p className="ql-balance__value">{items.length}</p>
        <div className="ql-balance__meta">
          <div className="ql-balance__stat">
            <span>Sẵn sàng</span>
            <strong>{available}</strong>
          </div>
          <div className="ql-balance__stat">
            <span>Đang mượn</span>
            <strong>{borrowed}</strong>
          </div>
          <div className="ql-balance__stat">
            <span>Nhà kho</span>
            <strong>{warehouseAll.length}</strong>
          </div>
        </div>
      </section>

      <label className="ql-search-field">
        <Icon f7="search" />
        <input
          type="search"
          placeholder="Tìm dụng cụ, người mượn..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          enterKeyHint="search"
        />
        {query ? (
          <button type="button" className="ql-search-field__clear" onClick={() => setQuery('')} aria-label="Xóa">
            <Icon f7="xmark_circle_fill" />
          </button>
        ) : null}
      </label>

      <div className="ql-section-head">
        <h2>Kho đồ dùng</h2>
        <span className="ql-section-head__meta">{warehouseItems.length} món</span>
      </div>

      <ItemList items={warehouseItems} />
    </Page>
  );
}
