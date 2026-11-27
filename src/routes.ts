import { WarehousePage } from './pages/WarehousePage';
import { FoodPage } from './pages/FoodPage';
import { GardenPage } from './pages/GardenPage';
import { StatsPage } from './pages/StatsPage';
import { ItemDetailPage } from './pages/ItemDetailPage';
import { ItemCreatePage, ItemEditPage } from './pages/ItemFormPage';
import { PlantCreatePage, PlantEditPage } from './pages/PlantFormPage';
import { PlantDetailPage } from './pages/PlantDetailPage';
import { JobCreatePage } from './pages/JobFormPage';
import { FoodCreatePage, FoodEditPage } from './pages/FoodFormPage';
import { FoodDetailPage } from './pages/FoodDetailPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { LocationsPage } from './pages/LocationsPage';
import { StyleguidePage } from './pages/StyleguidePage';

const routes = [
  { path: '/', redirect: '/warehouse/' },
  { path: '/warehouse/', component: WarehousePage },
  { path: '/rooms/', redirect: '/food/' },
  { path: '/food/', component: FoodPage },
  { path: '/food/new/', component: FoodCreatePage },
  { path: '/food/:id/edit/', component: FoodEditPage },
  { path: '/food/:id/', component: FoodDetailPage },
  { path: '/garden/', component: GardenPage },
  { path: '/garden/plant/new/', component: PlantCreatePage },
  { path: '/garden/plant/:id/edit/', component: PlantEditPage },
  { path: '/garden/plant/:id/', component: PlantDetailPage },
  { path: '/garden/job/new/', component: JobCreatePage },
  { path: '/stats/', component: StatsPage },
  { path: '/categories/', component: CategoriesPage },
  { path: '/locations/', component: LocationsPage },
  { path: '/item/new/', component: ItemCreatePage },
  { path: '/item/:id/edit/', component: ItemEditPage },
  { path: '/item/:id/', component: ItemDetailPage },
  { path: '/styleguide/', component: StyleguidePage },
];

export default routes;
