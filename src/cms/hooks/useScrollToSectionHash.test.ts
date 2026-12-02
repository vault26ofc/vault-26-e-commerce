import { act, renderHook } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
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

/** Render the hook on the homepage at `url`; returns navigate() for in-page link taps. */
const renderAt = (url: string) =>
  renderHook(() => { useScrollToSectionHash(sections); return useNavigate(); }, {
    wrapper: ({ children }: { children: ReactNode }) => createElement(MemoryRouter, { initialEntries: [url] }, children),
  });

beforeEach(() => {
  document.body.innerHTML = '<div id="section-a"></div><div id="section-j"></div>';
  jumps = vi.fn();
  Element.prototype.scrollIntoView = jumps;
});
afterEach(() => vi.useRealTimers());

describe('useScrollToSectionHash', () => {
  it('jumps to the Journal section on arrival at /#lookbook', () => {
    renderAt('/#lookbook');
    expect(jumps).toHaveBeenCalledTimes(1);
  });

  it('follows the section while the page above it keeps loading', () => {
    renderAt('/#lookbook');
    resize();
    resize();
    expect(jumps).toHaveBeenCalledTimes(3);
  });

  it('stops following once the visitor scrolls', () => {
    renderAt('/#lookbook');
    window.dispatchEvent(new Event('wheel'));
    resize();
    expect(jumps).toHaveBeenCalledTimes(1);
  });

  it('keeps following for up to 30 seconds while the live page loads', () => {
    vi.useFakeTimers();
    renderAt('/#lookbook');
    vi.advanceTimersByTime(29_000);
    resize();
    expect(jumps).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(1_000);
    resize();
    expect(jumps).toHaveBeenCalledTimes(2);
  });

  it('turns browser scroll anchoring off while following (it drifted the page away from the target)', () => {
    renderAt('/#lookbook');
    expect(document.documentElement.classList.contains('scroll-anchor-off')).toBe(true);
  });

  it('gives scroll anchoring back once the visitor scrolls', () => {
    renderAt('/#lookbook');
    window.dispatchEvent(new Event('touchstart'));
    expect(document.documentElement.classList.contains('scroll-anchor-off')).toBe(false);
  });

  it('gives scroll anchoring back when leaving the page', () => {
    const { unmount } = renderAt('/#lookbook');
    unmount();
    expect(document.documentElement.classList.contains('scroll-anchor-off')).toBe(false);
  });

  it('does nothing when the hash names no section on the page', () => {
    renderAt('/#section-zzz');
    resize();
    expect(jumps).not.toHaveBeenCalled();
  });

  it('scrolls to the Journal when a link on the homepage itself is tapped (no page rebuild)', () => {
    const { result } = renderAt('/');
    expect(jumps).not.toHaveBeenCalled();
    act(() => result.current('/#lookbook'));
    expect(jumps).toHaveBeenCalledTimes(1);
  });

  it('scrolls back to the Journal when the same link is tapped again after scrolling away', () => {
    const { result } = renderAt('/#lookbook');
    window.dispatchEvent(new Event('wheel'));
    act(() => result.current('/#lookbook'));
    expect(jumps).toHaveBeenCalledTimes(2);
  });

  it('ignores a broken address like /#100%off instead of crashing the homepage', () => {
    expect(() => renderAt('/#100%off')).not.toThrow();
    expect(jumps).not.toHaveBeenCalled();
  });
});
