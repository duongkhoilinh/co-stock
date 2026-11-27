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
}

/** Back left · title centered · actions right */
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
