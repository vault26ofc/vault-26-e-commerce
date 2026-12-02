import type { CMSSection } from '../types';

/** Anchor id for a section, so Admin → CMS "View on site" can link to /#section-<id>. */
export const sectionAnchor = (id: string) => `section-${id}`;

/**
 * The anchor a URL hash (without "#") should scroll to, or null to stay put.
 * "#lookbook" (where /lookbook redirects) means the homepage Journal section.
 */
export function resolveSectionAnchor(hash: string, sections: Pick<CMSSection, 'id' | 'section_type'>[]): string | null {
  if (hash === 'lookbook') {
    const journal = sections.find((s) => s.section_type === 'lookbook');
    return journal ? sectionAnchor(journal.id) : null;
  }
  if (!hash.startsWith('section-')) return null;
  return sections.some((s) => sectionAnchor(s.id) === hash) ? hash : null;
}
