import { App as F7App, Views, View, Toolbar, Link } from 'framework7-react';
import { ThemeProvider, useTheme } from './theme/ThemeContext';
import { CatalogProvider } from './data/CatalogContext';
import { InventoryProvider } from './data/InventoryContext';
import routes from './routes';

function AppShell() {
  const { isDark } = useTheme();

  return (
    <F7App
      name="Quản Lý Nhà Cỏ"
      theme="ios"
      colors={{ primary: '#006d5b' }}
      darkMode={isDark}
      routes={routes}
    >
      <Views tabs className="safe-areas">
        <Toolbar tabbar icons bottom position="fixed" className="ql-tabbar">
          <Link tabLink="#view-warehouse" tabLinkActive iconF7="shippingbox_fill" text="Kho" />
          <Link tabLink="#view-rooms" iconF7="house_fill" text="Nhà" />
          <Link tabLink="#view-garden" iconF7="tree" text="Vườn" />
          <Link tabLink="#view-stats" iconF7="chart_bar_alt_fill" text="Tổng quan" />
        </Toolbar>

        <View
          id="view-warehouse"
          main
          tab
          tabActive
          url="/warehouse/"
          iosSwipeBack
        />
        <View id="view-rooms" tab url="/rooms/" iosSwipeBack />
        <View id="view-garden" tab url="/garden/" iosSwipeBack />
        <View id="view-stats" tab url="/stats/" iosSwipeBack />
      </Views>
    </F7App>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <CatalogProvider>
        <InventoryProvider>
          <AppShell />
        </InventoryProvider>
      </CatalogProvider>
    </ThemeProvider>
  );
}
