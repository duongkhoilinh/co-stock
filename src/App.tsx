import { useCallback, useEffect, useRef, useState } from 'react';
import { App as F7App, Views, View, Toolbar, Link, f7, f7ready } from 'framework7-react';
import { ThemeProvider, useTheme } from './theme/ThemeContext';
import { CatalogProvider } from './data/CatalogContext';
import { FoodProvider } from './data/FoodContext';
import { GardenProvider } from './data/GardenContext';
import { InventoryProvider } from './data/InventoryContext';
import { showAppTabbar } from './utils/tabbar';
import routes from './routes';

const TABS = [
  { view: '#view-warehouse', root: '/warehouse/', icon: 'shippingbox_fill', label: 'Thiết bị' },
  { view: '#view-garden', root: '/garden/', icon: 'tree', label: 'Chăm vườn' },
  { view: '#view-food', root: '/food/', icon: 'cart_fill', label: 'Thực phẩm' },
  { view: '#view-stats', root: '/stats/', icon: 'chart_bar_alt_fill', label: 'Tổng quan' },
] as const;

function isTabRoot(path: string | undefined, root: string) {
  if (!path) return false;
  const normalized = path.endsWith('/') ? path : `${path}/`;
  return normalized === root;
}

function AppShell() {
  const { isDark } = useTheme();
  const [activeIndex, setActiveIndex] = useState(0);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });
  const innerRef = useRef<HTMLElement | null>(null);

  const measureIndicator = useCallback((index: number) => {
    const inner = document.querySelector('.ql-tabbar .toolbar-inner') as HTMLElement | null;
    innerRef.current = inner;
    const links = document.querySelectorAll('.ql-tabbar .tab-link');
    const link = links[index] as HTMLElement | undefined;
    if (!inner || !link) return;
    setIndicator({
      left: link.offsetLeft,
      width: link.offsetWidth,
      ready: true,
    });
  }, []);

  const goToParentTab = useCallback(
    (index: number) => {
      const tab = TABS[index];
      setActiveIndex(index);
      showAppTabbar();

      f7.tab.show(tab.view);

      const view = f7.views.get(tab.view);
      const router = view?.router;
      if (router) {
        const currentPath = router.currentRoute?.path ?? router.currentRoute?.url ?? '';
        if (!isTabRoot(currentPath, tab.root)) {
          router.navigate(tab.root, {
            clearPreviousHistory: true,
            animate: false,
            ignoreCache: true,
          });
        }
      }

      requestAnimationFrame(() => measureIndicator(index));
    },
    [measureIndicator],
  );

  useEffect(() => {
    measureIndicator(activeIndex);
    const onResize = () => measureIndicator(activeIndex);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [activeIndex, measureIndicator, isDark]);

  useEffect(() => {
    f7ready(() => {
      measureIndicator(0);
      showAppTabbar();
    });
  }, [measureIndicator]);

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
          <span
            className={`ql-tabbar__indicator${indicator.ready ? ' is-ready' : ''}`}
            style={{
              width: `${indicator.width}px`,
              transform: `translateX(${indicator.left}px)`,
            }}
            aria-hidden
          />
          {TABS.map((tab, index) => (
            <Link
              key={tab.view}
              tabLink={tab.view}
              tabLinkActive={index === 0}
              iconF7={tab.icon}
              aria-label={tab.label}
              className="ql-tabbar__link"
              onClick={(event) => {
                event.preventDefault();
                goToParentTab(index);
              }}
            />
          ))}
        </Toolbar>

        <View
          id="view-warehouse"
          main
          tab
          tabActive
          url="/warehouse/"
          iosSwipeBack
          onTabShow={() => setActiveIndex(0)}
        />
        <View
          id="view-garden"
          tab
          url="/garden/"
          iosSwipeBack
          onTabShow={() => setActiveIndex(1)}
        />
        <View
          id="view-food"
          tab
          url="/food/"
          iosSwipeBack
          onTabShow={() => setActiveIndex(2)}
        />
        <View
          id="view-stats"
          tab
          url="/stats/"
          iosSwipeBack
          onTabShow={() => setActiveIndex(3)}
        />
      </Views>
    </F7App>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <CatalogProvider>
        <InventoryProvider>
          <GardenProvider>
            <FoodProvider>
              <AppShell />
            </FoodProvider>
          </GardenProvider>
        </InventoryProvider>
      </CatalogProvider>
    </ThemeProvider>
  );
}
