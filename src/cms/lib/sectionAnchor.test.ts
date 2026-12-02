import { resolveSectionAnchor, sectionAnchor } from './sectionAnchor';
import type { CMSSection } from '../types';

const sections: Pick<CMSSection, 'id' | 'section_type'>[] = [
  { id: 'a', section_type: 'hero' },
  { id: 'j', section_type: 'lookbook' },
];

describe('sectionAnchor', () => {
  it('builds the anchor id Admin → CMS "View on site" links to', () => {
    expect(sectionAnchor('a')).toBe('section-a');
  });
});

describe('resolveSectionAnchor', () => {
  it('keeps a link to a section that is on the page', () => {
    expect(resolveSectionAnchor('section-a', sections)).toBe('section-a');
  });

  it('ignores a link to a section that is not on the page', () => {
    expect(resolveSectionAnchor('section-zzz', sections)).toBeNull();
  });

  it('sends #lookbook (where /lookbook redirects) to the Journal section', () => {
    expect(resolveSectionAnchor('lookbook', sections)).toBe('section-j');
  });

  it('sends #lookbook nowhere when the Journal section is hidden', () => {
    expect(resolveSectionAnchor('lookbook', [{ id: 'a', section_type: 'hero' }])).toBeNull();
  });

  it('ignores an empty hash', () => {
    expect(resolveSectionAnchor('', sections)).toBeNull();
  });
});
