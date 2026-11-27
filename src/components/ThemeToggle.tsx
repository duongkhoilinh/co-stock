import { Link, Icon } from 'framework7-react';
import { useTheme } from '../theme/ThemeContext';

interface ThemeToggleProps {
  /** Soft white chip for home greeting. Default: plain navbar icon. */
  chip?: boolean;
}

export function ThemeToggle({ chip = false }: ThemeToggleProps) {
  const { isDark, toggleTheme } = useTheme();
  const icon = isDark ? 'sun_max' : 'moon';
  const label = isDark ? 'Chuyển sang sáng' : 'Chuyển sang tối';

  const onToggle = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    toggleTheme();
  };

  if (chip) {
    return (
      <Link className="ql-icon-btn" aria-label={label} onClick={onToggle}>
        <Icon f7={icon} />
      </Link>
    );
  }

  return (
    <Link
      iconF7={icon}
      iconOnly
      className="ql-nav-btn"
      aria-label={label}
      onClick={onToggle}
    />
  );
}
