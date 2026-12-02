import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import type { CMSSection } from '../types';
import ProductCard from '@/components/product/ProductCard';
import { useShopProducts } from '@/components/polka/useShopProducts';
import { RedTag, SeeAll, TextColumns, TornEdge } from '@/components/polka/Polka';
import { resolveHref, type LinkValue } from '@/lib/links';
import type { ProductPickConfig } from '@/cms/lib/sectionProducts';

/*
 * Polka double scroll (video 5): the left half is pinned Editor's Red with a
 * giant white phrase that slides sideways as you scroll; the right half is a
 * normal scrolling product column.
 */
export default function SplitScrollSection({ section }: { section?: CMSSection }) {
  const cfg = (section?.config || {}) as ProductPickConfig & { phrase?: string; caption?: string; title?: string; see_all_label?: string; see_all_link?: LinkValue };
  const phrase = cfg.phrase;
  const products = useShopProducts(8, cfg);
  const shown = products.slice(0, 8);
  const lastRowStart = shown.length - (shown.length % 2 || 2); // 2-column grid
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-66%']);

  return (
    <section ref={ref} className="relative bg-white md:grid md:grid-cols-2">
      {/* Pinned red panel. clip-path: Chrome otherwise paints a ghost of the drifting text
          texture over the white product column next to it. */}
      <div className="relative md:sticky md:top-0 h-[46vh] md:h-screen bg-[#BB0006] overflow-hidden isolate [clip-path:inset(0)]">
        <TextColumns count={6} color="rgba(0,0,0,0.22)" className="hidden md:grid absolute inset-0 p-4 opacity-80" />
        <div className="absolute inset-0 flex items-center overflow-hidden">
          <motion.p
            style={{ x }}
            className="font-display font-[800] uppercase text-white whitespace-nowrap leading-[0.8] text-[34vw] md:text-[clamp(160px,34vh,360px)] pl-[4%] will-change-transform"
          >
            {phrase.repeat(3)}
          </motion.p>
        </div>
        {/* md: sits above the bottom torn edge (its height + 24px). */}
        <p className="absolute left-5 md:left-8 bottom-6 md:bottom-[calc(clamp(28px,4vw,64px)+24px)] max-w-[320px] font-sans text-white text-[13px] md:text-[14px] leading-relaxed">
          — {cfg.caption}
        </p>
      </div>

      {/* Scrolling product column */}
      <div className="px-4 sm:px-6 md:px-8 lg:px-[30px] py-12 md:py-[min(10vh,96px)]">
        <div className="flex items-end justify-between gap-4 mb-8">
          <RedTag>{cfg.title}</RedTag>
          <SeeAll to={resolveHref(cfg.see_all_link, '/shop')}>{cfg.see_all_label}</SeeAll>
        </div>
        <div className="grid grid-cols-2 gap-x-3 md:gap-x-4 gap-y-10">
          {shown.map((p, i) => (
            // Staggered, except the last row, so the column ends level.
            <div key={p.id} className={i % 4 === 1 && i < lastRowStart ? 'md:mt-24' : undefined}>
              <ProductCard p={p} />
            </div>
          ))}
        </div>
      </div>
      <TornEdge color="#FFFFFF" position="bottom" seed={71} />
    </section>
  );
}
