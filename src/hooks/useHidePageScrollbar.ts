import { useEffect } from 'react';

/**
 * Hides the page scrollbar while the storefront is mounted, so the fixed red header runs to the
 * right edge (a classic scrollbar draws a white strip beside it). Scrolling itself is unchanged.
 * Admin pages don't use this, so they keep their scrollbar.
 */
export function useHidePageScrollbar(): void {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('store-no-scrollbar');
    return () => root.classList.remove('store-no-scrollbar');
  }, []);
}
