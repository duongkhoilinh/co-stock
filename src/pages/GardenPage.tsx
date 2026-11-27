import { Page, Link } from 'framework7-react';
import { AppNavbar } from '../components/AppNavbar';
import { ItemList } from '../components/ItemList';
import { LocationCards } from '../components/LocationCards';
import { useInventory } from '../data/InventoryContext';
import { showAppTabbar } from '../utils/tabbar';

export function GardenPage() {
  const { getItemsByKind, getLocationsByKind } = useInventory();
  const locations = getLocationsByKind('garden');
  const items = getItemsByKind('garden');

  return (
    <Page name="garden" onPageBeforeIn={showAppTabbar} onPageAfterIn={showAppTabbar}>
      <AppNavbar
        title="Làm vườn"
        right={<Link href="/item/new/?kind=garden" iconF7="plus" iconOnly className="ql-nav-btn" aria-label="Thêm" />}
      />

      <div className="ql-page-shell">
        <p className="ql-page-intro">Dụng cụ và vật tư theo từng khu vực vườn.</p>
      </div>

      <LocationCards locations={locations} />

      <div className="ql-section-head">
        <h2>Danh sách</h2>
        <Link href="/item/new/?kind=garden" className="ql-text-link">
          Thêm mới
        </Link>
      </div>

      <ItemList items={items} />
    </Page>
  );
}
