const TABBAR_SELECTOR = '.ql-tabbar';
const HIDDEN_CLASS = 'ql-tabbar--hidden';

export function hideAppTabbar() {
  document.body.classList.add('ql-no-tabbar');
  const el = document.querySelector(TABBAR_SELECTOR) as HTMLElement | null;
  if (el) {
    el.classList.add(HIDDEN_CLASS);
  }
}

export function showAppTabbar() {
  document.body.classList.remove('ql-no-tabbar');
  const el = document.querySelector(TABBAR_SELECTOR) as HTMLElement | null;
  if (el) {
    el.classList.remove(HIDDEN_CLASS);
    el.style.display = '';
    el.style.visibility = '';
    el.style.pointerEvents = '';
  }
}
