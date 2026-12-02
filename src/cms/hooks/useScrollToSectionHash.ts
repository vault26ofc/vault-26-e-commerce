import { useEffect } from 'react';
import type { CMSSection } from '../types';
import { resolveSectionAnchor } from '../lib/sectionAnchor';

/** How long to keep following the target while the page above it loads. */
const FOLLOW_MS = 10_000;

/**
 * Scroll to the section the URL hash names (/#section-<id> from Admin → CMS "View on site",
 * /#lookbook from the /lookbook redirect). Sections above it load lazily and keep growing the
 * page for a few seconds, so keep re-jumping whenever the page resizes, until the visitor
 * scrolls on their own or FOLLOW_MS passes.
 */
export function useScrollToSectionHash(sections: Pick<CMSSection, 'id' | 'section_type'>[]): void {
  useEffect(() => {
    const id = resolveSectionAnchor(decodeURIComponent(window.location.hash.slice(1)), sections);
    if (!id) return;
    const jump = () => document.getElementById(id)?.scrollIntoView({ block: 'start' });
    jump();

    const follow = new ResizeObserver(jump);
    follow.observe(document.body);
    const userEvents = ['wheel', 'touchstart', 'keydown'] as const;
    const stop = () => {
      follow.disconnect();
      window.clearTimeout(timer);
      userEvents.forEach((e) => window.removeEventListener(e, stop));
    };
    const timer = window.setTimeout(stop, FOLLOW_MS);
    userEvents.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    return stop;
  }, [sections]);
}
