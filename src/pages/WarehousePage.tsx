import { useMemo, useState } from 'react';
import { Page, Link, Icon } from 'framework7-react';
import { ItemList } from '../components/ItemList';
import { SearchField } from '../components/SearchField';
import { ThemeToggle } from '../components/ThemeToggle';
import { useInventory } from '../data/InventoryContext';
import { locationKindLabel } from '../utils/labels';
import { showAppTabbar } from '../utils/tabbar';

export function WarehousePage() {
  const { items, loading, error, refresh } = useInventory();
  const [query, setQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.locationLabel.toLowerCase().includes(q) ||
        locationKindLabel[item.locationKind].toLowerCase().includes(q) ||
        item.borrowedBy?.toLowerCase().includes(q),
    );
  }, [items, query]);

  return (
    <Page name="warehouse" onPageBeforeIn={showAppTabbar} onPageAfterIn={showAppTabbar}>
      <header className="ql-page-header ql-greet">
        <div className="ql-greet__copy">
          <p className="ql-greet__hi">Xin chào</p>
          <h1 className="ql-greet__name">Nhà Cỏ</h1>
        </div>
        <div className="ql-greet__actions">
          <ThemeToggle chip />
          <Link href="/item/new/" className="ql-add-btn" aria-label="Thêm thiết bị">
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

      <SearchField
        value={query}
        onChange={setQuery}
        placeholder="Tìm thiết bị, vị trí, người mượn..."
        ariaLabel="Tìm kiếm thiết bị"
      />

      <div className="ql-section-head">
        <h2>Tất cả thiết bị</h2>
        <span className="ql-section-head__meta">{filteredItems.length} món</span>
      </div>

      <ItemList
        items={filteredItems}
        emptyTitle="Chưa có thiết bị"
        emptyDescription="Thêm thiết bị hoặc dụng cụ ở kho, trong nhà hay vườn để bắt đầu theo dõi."
      />
    </Page>
  );
}
