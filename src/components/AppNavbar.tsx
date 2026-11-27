import type { ReactNode } from 'react';
import { Navbar, NavLeft, NavTitle, NavRight, Link } from 'framework7-react';
import { ThemeToggle } from './ThemeToggle';

interface AppNavbarProps {
  title: string;
  /** Show back chevron on the left */
  back?: boolean;
  backHref?: string;
  showThemeToggle?: boolean;
  right?: ReactNode;
  /**
   * Framework7 Page slot. Keep `fixed` so the bar stays outside `.page-content`.
   * Call sites should pass `slot="fixed"` (React only puts it on the element props if set at JSX).
   */
  slot?: 'fixed' | string;
}

/**
 * Back left · title centered · actions right.
 *
 * Always use as: `<AppNavbar slot="fixed" … />` — direct child of `<Page>`.
 * displayName stays `f7-navbar` as a fallback for Framework7 fixed-tag detection.
 */
export function AppNavbar({
  title,
  back = false,
  backHref,
  showThemeToggle = true,
  right,
}: AppNavbarProps) {
  return (
    <Navbar outline className="ql-navbar">
      {back ? (
        <NavLeft>
          <Link
            back
            href={backHref}
            iconOnly
            iconF7="chevron_left"
            className="ql-nav-btn"
            aria-label="Quay lại"
          />
        </NavLeft>
      ) : (
        <NavLeft />
      )}
      <NavTitle>{title}</NavTitle>
      <NavRight>
        {right}
        {showThemeToggle ? <ThemeToggle /> : null}
      </NavRight>
    </Navbar>
  );
}

AppNavbar.displayName = 'f7-navbar';
