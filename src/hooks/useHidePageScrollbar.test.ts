import { renderHook } from '@testing-library/react';
import { useHidePageScrollbar } from './useHidePageScrollbar';

const hidden = () => document.documentElement.classList.contains('store-no-scrollbar');

describe('useHidePageScrollbar', () => {
  it('hides the page scrollbar while mounted', () => {
    const { unmount } = renderHook(() => useHidePageScrollbar());
    expect(hidden()).toBe(true);
    unmount();
  });

  it('gives the scrollbar back on unmount (admin pages)', () => {
    const { unmount } = renderHook(() => useHidePageScrollbar());
    unmount();
    expect(hidden()).toBe(false);
  });
});
