import { renderHook } from '@testing-library/react';
import { useScrollToSectionHash } from './useScrollToSectionHash';

// jsdom has neither ResizeObserver nor scrollIntoView. The stub honours disconnect(), like the real one.
let resize: () => void = () => {};
class RO {
  private on = true;
  constructor(cb: () => void) { resize = () => { if (this.on) cb(); }; }
  observe() {}
  disconnect() { this.on = false; }
}
vi.stubGlobal('ResizeObserver', RO);

const sections = [{ id: 'a', section_type: 'hero' as const }, { id: 'j', section_type: 'lookbook' as const }];
let jumps: ReturnType<typeof vi.fn>;

beforeEach(() => {
  document.body.innerHTML = '<div id="section-a"></div><div id="section-j"></div>';
  jumps = vi.fn();
  Element.prototype.scrollIntoView = jumps;
  window.location.hash = '#lookbook';
});
afterEach(() => vi.useRealTimers());

describe('useScrollToSectionHash', () => {
  it('jumps to the Journal section on arrival at /#lookbook', () => {
    renderHook(() => useScrollToSectionHash(sections));
    expect(jumps).toHaveBeenCalledTimes(1);
  });

  it('follows the section while the page above it keeps loading', () => {
    renderHook(() => useScrollToSectionHash(sections));
    resize();
    resize();
    expect(jumps).toHaveBeenCalledTimes(3);
  });

  it('stops following once the visitor scrolls', () => {
    renderHook(() => useScrollToSectionHash(sections));
    window.dispatchEvent(new Event('wheel'));
    resize();
    expect(jumps).toHaveBeenCalledTimes(1);
  });

  it('keeps following for up to 30 seconds while the live page loads', () => {
    vi.useFakeTimers();
    renderHook(() => useScrollToSectionHash(sections));
    vi.advanceTimersByTime(29_000);
    resize();
    expect(jumps).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(1_000);
    resize();
    expect(jumps).toHaveBeenCalledTimes(2);
  });

  it('turns browser scroll anchoring off while following (it drifted the page away from the target)', () => {
    renderHook(() => useScrollToSectionHash(sections));
    expect(document.documentElement.classList.contains('scroll-anchor-off')).toBe(true);
  });

  it('gives scroll anchoring back once the visitor scrolls', () => {
    renderHook(() => useScrollToSectionHash(sections));
    window.dispatchEvent(new Event('touchstart'));
    expect(document.documentElement.classList.contains('scroll-anchor-off')).toBe(false);
  });

  it('gives scroll anchoring back when leaving the page', () => {
    const { unmount } = renderHook(() => useScrollToSectionHash(sections));
    unmount();
    expect(document.documentElement.classList.contains('scroll-anchor-off')).toBe(false);
  });

  it('does nothing when the hash names no section on the page', () => {
    window.location.hash = '#section-zzz';
    renderHook(() => useScrollToSectionHash(sections));
    resize();
    expect(jumps).not.toHaveBeenCalled();
  });
});
