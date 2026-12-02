import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import type { CMSSection } from '../types';
import { resolveSectionAnchor } from '../lib/sectionAnchor';

/** Safety net: stop following the target this long after arrival even if the visitor never scrolls. */
const FOLLOW_MS = 30_000;

/** A hand-typed address like /#100%off is not valid percent-encoding: treat it as no hash rather than crash the page. */
function decodeHash(hash: string): string {
  try {
    return decodeURIComponent(hash.slice(1));
  } catch {
    return '';
  }
}

/**
 * Scroll to the section the URL hash names (/#section-<id> from Admin → CMS "View on site",
 * /#lookbook from Lookbook links and the /lookbook redirect). Runs again on every in-page link
 * tap (same page, new hash), so the page scrolls there instead of being rebuilt.
 *
 * Sections above it load lazily and keep growing the page for several seconds on a live
 * connection, so re-jump whenever the page resizes, until the visitor scrolls on their own
 * (or FOLLOW_MS passes).
 *
 * While following, browser scroll anchoring is switched off (html.scroll-anchor-off): measured on
 * the live site, it kept nudging the page up by ~177px as the sections above settled, carrying
 * the target off its place without any resize to re-jump on.
 */
export function useScrollToSectionHash(sections: Pick<CMSSection, 'id' | 'section_type'>[]): void {
  const { hash, key } = useLocation();
  useEffect(() => {
    const id = resolveSectionAnchor(decodeHash(hash), sections);
    if (!id) return;
    const root = document.documentElement;
    const jump = () => document.getElementById(id)?.scrollIntoView({ block: 'start' });
    root.classList.add('scroll-anchor-off');
    jump();

    const follow = new ResizeObserver(jump);
    follow.observe(document.body);
    const userEvents = ['wheel', 'touchstart', 'keydown'] as const;
    const stop = () => {
      follow.disconnect();
      window.clearTimeout(timer);
      root.classList.remove('scroll-anchor-off');
      userEvents.forEach((e) => window.removeEventListener(e, stop));
    };
    const timer = window.setTimeout(stop, FOLLOW_MS);
    userEvents.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    return stop;
  }, [sections, hash, key]);
}
