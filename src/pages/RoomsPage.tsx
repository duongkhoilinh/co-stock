import { Page, Link } from 'framework7-react';
import { AppNavbar } from '../components/AppNavbar';
import { ItemList } from '../components/ItemList';
import { LocationCards } from '../components/LocationCards';
import { useInventory } from '../data/InventoryContext';
import { showAppTabbar } from '../utils/tabbar';

export function RoomsPage() {
  const { getItemsByKind, getLocationsByKind } = useInventory();
  const locations = getLocationsByKind('room');
  const items = getItemsByKind('room');

  return (
    <Page name="rooms" onPageBeforeIn={showAppTabbar} onPageAfterIn={showAppTabbar}>
      <AppNavbar
        slot="fixed"
        title="Trong nhà"
        right={<Link href="/item/new/?kind=room" iconF7="plus" iconOnly className="ql-nav-btn" aria-label="Thêm" />}
      />

      <div className="ql-page-shell">
        <p className="ql-page-intro">Đồ dùng theo từng không gian trong nhà.</p>
      </div>

      <LocationCards locations={locations} />

      <div className="ql-section-head">
        <h2>Tất cả món</h2>
        <span className="ql-muted" style={{ fontSize: '0.85rem' }}>
          {items.length} món
        </span>
      </div>

      <ItemList items={items} />
    </Page>
  );
}
