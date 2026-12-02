import { Fragment, Suspense } from 'react';
import { useSEO } from '@/lib/useSEO';
import { useCMSPage } from '@/cms/hooks/useCMSPage';
import { useScrollToSectionHash } from '@/cms/hooks/useScrollToSectionHash';
import { SECTION_COMPONENTS } from '@/cms/registry';
import type { CMSSection } from '@/cms/types';
import { sectionAnchor } from '@/cms/lib/sectionAnchor';

function SectionRenderer({ section }: { section: CMSSection }) {
  const Component = SECTION_COMPONENTS[section.section_type as keyof typeof SECTION_COMPONENTS];
  if (!Component) return null;
  return (
    <Suspense fallback={null}>
      <Component section={section} />
    </Suspense>
  );
}

/** The homepage is exactly what Admin → CMS says: its sections, order and visibility. */
export default function Home() {
  useSEO({
    page: 'home',
    title: 'VAULT 26 — Premium Streetwear Archive',
    description: 'Where high fashion meets street authenticity. Not just worn. Remembered.',
  });
  const { sections } = useCMSPage('home');
  useScrollToSectionHash(sections);

  return (
    <div className="bg-white min-h-screen relative">
      {sections.map((section) => (
        <Fragment key={section.id}>
          {/* Zero-height anchor: leaves each section's own layout (sticky, full-bleed…) untouched. */}
          <div id={sectionAnchor(section.id)} aria-hidden className="scroll-mt-16" />
          <SectionRenderer section={section} />
        </Fragment>
      ))}
    </div>
  );
}
