import { WarehousePage } from './pages/WarehousePage';
import { RoomsPage } from './pages/RoomsPage';
import { GardenPage } from './pages/GardenPage';
import { StatsPage } from './pages/StatsPage';
import { ItemDetailPage } from './pages/ItemDetailPage';
import { ItemCreatePage, ItemEditPage } from './pages/ItemFormPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { LocationsPage } from './pages/LocationsPage';
import { StyleguidePage } from './pages/StyleguidePage';

const routes = [
  { path: '/', redirect: '/warehouse/' },
  { path: '/warehouse/', component: WarehousePage },
  { path: '/rooms/', component: RoomsPage },
  { path: '/garden/', component: GardenPage },
  { path: '/stats/', component: StatsPage },
  { path: '/categories/', component: CategoriesPage },
  { path: '/locations/', component: LocationsPage },
  { path: '/item/new/', component: ItemCreatePage },
  { path: '/item/:id/edit/', component: ItemEditPage },
  { path: '/item/:id/', component: ItemDetailPage },
  { path: '/styleguide/', component: StyleguidePage },
];

export default routes;
