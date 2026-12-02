# Homepage Clean-up Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the team's 9 review points on the storefront homepage and make the matching admin changes, without changing animations.

**Architecture:** The homepage renders `website_sections` rows (Admin → CMS) and the nav renders `mega_menu_tabs` (Admin → Mega Menu), so removals are data switches run last, after deploy. Visual fixes are small edits in section and layout components. `/lookbook` becomes a redirect to the homepage Journal section through a `#lookbook` hash that Home resolves.

**Tech Stack:** Vite · React 18 · TypeScript · Tailwind · framer-motion · react-router v6 · Supabase · Vitest + Testing Library (jsdom) · Playwright (screenshots only).

**Spec:** `docs/superpowers/specs/2026-12-02-homepage-cleanup-design.md`

## Global Constraints

- No animation changes; no new dependencies; no new colours (palette `#BB0006 #AA0001 #0F0F0F #F1F1F1 #FFFFFF`).
- Removed sections are **hidden only** (`is_visible=false`); no section component is deleted.
- Billing app and test catalogue data are untouched.
- **No commits, pushes or deploys** until the user says so (user instruction). When they do: author per repo history, no Claude/Anthropic co-author trailer.
- Live DB changes run only in Task 6, after the new code is live, with a JSON backup first.
- All work in `vault-26-e-commerce-org/`. Dev server: `npm run dev -- --port 5173`.

## Review Focus

1. Phone width (390px), 2-column cards: name + price + heart + basket must not overflow; the compare-at price wraps below the price. Checked by the phone screenshot in Task 5.
2. `/lookbook` when the Journal section is hidden or missing: land on the homepage top with no error. `resolveSectionAnchor` test in Task 4.
3. Clicking a `/lookbook` link while already on the homepage still scrolls to the Journal section. Playwright check in Task 5.
4. Leaving the storefront for `/admin` brings the page scrollbar back. Hook cleanup test in Task 1.
5. The heart still toggles the wishlist without opening the product page. ProductCard test in Task 2.

---

### Task 1: Header — full-width red bar and visible logo

**Files:**
- Create: `src/lib/brand.ts`, `src/hooks/useHidePageScrollbar.ts`, `src/hooks/useHidePageScrollbar.test.ts`
- Modify: `src/index.css` (after the `::-webkit-scrollbar` rules, ~line 108), `src/components/layout/StoreLayout.tsx`, `src/components/layout/Navbar.tsx:14`, `src/pages/admin/AdminLayout.tsx:31`, `src/pages/Auth.tsx:9`

**Interfaces:**
- Produces: `export const LOGO_URL: string` in `src/lib/brand.ts`, set to `https://res.cloudinary.com/dsqeawg67/image/upload/e_trim/v1776861404/WhatsApp_Image_2026-04-21_at_23.40.39-removebg-preview_1_ztvyke.png`. It's the same asset with its transparent padding trimmed (406×238). `export function useHidePageScrollbar(): void` adds the class `store-no-scrollbar` to `document.documentElement` on mount and removes it on unmount.

- [ ] **Step 1: Write the failing test** `src/hooks/useHidePageScrollbar.test.ts`
  - `it('hides the page scrollbar while mounted')`: `renderHook(() => useHidePageScrollbar())` → `expect(document.documentElement.classList.contains('store-no-scrollbar')).toBe(true)`.
  - `it('gives the scrollbar back on unmount (admin pages)')`: `const { unmount } = renderHook(...)`; `unmount()` → `expect(...contains('store-no-scrollbar')).toBe(false)`.
- [ ] **Step 2: Run** `npx vitest run src/hooks/useHidePageScrollbar.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** `useHidePageScrollbar` (one `useEffect`) and call it at the top of `StoreLayout()`. Add CSS: `html.store-no-scrollbar { scrollbar-width: none; }` and `html.store-no-scrollbar::-webkit-scrollbar { display: none; }`.
- [ ] **Step 4: Run** the same test. Expected: PASS.
- [ ] **Step 5: Logo.** Create `src/lib/brand.ts` with `LOGO_URL`. Delete the three local `LOGO_URL` constants and import it instead. Keep every existing `className` (the trimmed image now fills the same heights). Run `npx tsc --noEmit -p tsconfig.app.json`. Expected: no new errors in the touched files.

### Task 2: Product cards — heart in one place; Bestsellers without a gap

**Files:**
- Modify: `src/components/product/ProductCard.tsx:92-125`, `src/cms/sections/BestSellersSection.tsx:48-52`
- Create: `src/components/product/ProductCard.test.tsx`

**Interfaces:** ProductCard props are unchanged: `{ p: ProductCardData; large?: boolean }`.

- [ ] **Step 1: Write the failing test** `ProductCard.test.tsx`. Render `<MemoryRouter><ProductCard p={{ id: 'p1', slug: 'tee', name: 'Tee', images: ['a.jpg'], price: 999 }} /></MemoryRouter>`.
  - `it('puts the heart beside the basket, outside the photo link')`: `const heart = screen.getByRole('button', { name: /add to wishlist/i })` → `expect(heart.closest('a')).toBeNull()` and `expect(heart.parentElement).toContainElement(screen.getByRole('link', { name: /choose size for tee/i }))`.
  - `it('toggles the wishlist without navigating')`: click the heart → `expect(screen.getByRole('button', { name: /remove from wishlist/i })).toBeInTheDocument()`.
  - If `whileInView` needs `IntersectionObserver` in jsdom, stub it in the test file with `vi.stubGlobal`.
- [ ] **Step 2: Run** `npx vitest run src/components/product/ProductCard.test.tsx`. Expected: FAIL (`heart.closest('a')` is the photo link).
- [ ] **Step 3: Implement.** Move the heart `<button>` out of the photo `<Link>` into the info row. Wrap it with the basket link in `<div className="flex items-center gap-1.5 shrink-0">`. The heart button keeps its `onClick`, `aria-label`, `Heart` icon and wished fill, and becomes `w-8 h-8 md:w-9 md:h-9 flex items-center justify-center text-[#0F0F0F] hover:text-[#BB0006] transition-colors`. The price row becomes `flex flex-wrap items-baseline gap-x-2 mt-0.5` (Review Focus 1).
- [ ] **Step 4: Run** the test. Expected: PASS.
- [ ] **Step 5: Bestsellers.** Desktop row 3 renders `rest.slice(0, 4)` with column classes `['col-start-1', 'col-start-2', 'col-start-3', 'col-start-4'][i]` (literal strings, so Tailwind keeps them). Checked visually in Task 5.

### Task 3: Section visual fixes — end of Split Scroll, Categories, Photo Shuffle

**Files:**
- Modify: `src/cms/sections/SplitScrollSection.tsx`, `src/cms/sections/CategoryGridSection.tsx:70-100`, `src/cms/sections/PhotoShuffleSection.tsx:99`

Verified in the browser: the faint red text over the product column is a drawing glitch of the pinned panel's text texture. `clip-path: inset(0)` on the panel removes it (tested live).

- [ ] **Step 1: Split Scroll.**
  - Add `[clip-path:inset(0)]` to the pinned panel `div`.
  - Add `<TornEdge color="#FFFFFF" position="bottom" seed={71} />` as the section's last child (import from `@/components/polka/Polka`).
  - Lift the caption clear of the edge: `md:bottom-10` becomes `md:bottom-[calc(clamp(28px,4vw,64px)+24px)]`.
  - Line up the last row: the `md:mt-24` stagger applies only when `i % 4 === 1 && i < shown.length - 2`, where `shown = products.slice(0, 8)`.
- [ ] **Step 2: Categories.** Delete the two floating `MotionMedia` blocks, the `floatA`/`floatB` constants and the now-unused `MotionMedia` import. The heading and the numbered list stay unchanged.
- [ ] **Step 3: Photo Shuffle.** The panel overlay's `md:p-8` currently overrides its bottom padding, so the torn edge covers the tag and button. Replace `p-5 md:p-8 pb-[clamp(56px,7vw,100px)]` with `px-5 pt-5 md:px-8 md:pt-8 pb-[clamp(56px,7vw,100px)]`. Nothing else in this section changes.
- [ ] **Step 4: Run** `npx tsc --noEmit -p tsconfig.app.json` and `npx eslint src/cms/sections/SplitScrollSection.tsx src/cms/sections/CategoryGridSection.tsx src/cms/sections/PhotoShuffleSection.tsx`. Expected: no new errors. Visual check in Task 5.

### Task 4: Lookbook lives only in the Journal section

**Files:**
- Create: `src/cms/lib/sectionAnchor.ts`, `src/cms/lib/sectionAnchor.test.ts`
- Modify: `src/pages/Home.tsx`, `src/App.tsx` (lines 22 and 120), `src/cms/sections/LookbookSection.tsx`, `src/cms/sections/PolkaBentoSection.tsx:107`, `src/components/layout/Footer.tsx:60-61`, `src/components/layout/Navbar.tsx:852-868`, `public/sitemap.xml:39-43`, `src/lib/links.ts:10`, `src/pages/admin/AdminCMS.tsx:760`
- Delete: `src/pages/Lookbook.tsx`

**Interfaces:**
- Produces: `export const sectionAnchor = (id: string) => \`section-${id}\`` (moved here from Home.tsx) and `export function resolveSectionAnchor(hash: string, sections: Pick<CMSSection, 'id' | 'section_type'>[]): string | null`. The hash comes in without `#`.

- [ ] **Step 1: Write the failing tests** `sectionAnchor.test.ts`, with `sections = [{ id: 'a', section_type: 'hero' }, { id: 'j', section_type: 'lookbook' }]`:
  - `resolveSectionAnchor('section-a', sections)` → `'section-a'`
  - `resolveSectionAnchor('section-zzz', sections)` → `null`
  - `resolveSectionAnchor('lookbook', sections)` → `'section-j'`
  - `resolveSectionAnchor('lookbook', [{ id: 'a', section_type: 'hero' }])` → `null` (Journal hidden, Review Focus 2)
  - `resolveSectionAnchor('', sections)` → `null`
- [ ] **Step 2: Run** `npx vitest run src/cms/lib/sectionAnchor.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** `resolveSectionAnchor`. In `Home.tsx`, `useScrollToSectionHash` replaces its `startsWith('section-')` check with `const target = resolveSectionAnchor(hash, sections); if (!target) return;` and scrolls to `target`.
- [ ] **Step 4: Run** the test. Expected: PASS.
- [ ] **Step 5: Route.** In `App.tsx`, remove the `Lookbook` import and make the route `<Route path="/lookbook" element={<Navigate to="/#lookbook" replace />} />` (add `Navigate` to the react-router-dom import). Delete `src/pages/Lookbook.tsx`.
- [ ] **Step 6: Journal section** (`LookbookSection.tsx`):
  - Drop the `isPage` prop; the frames are always the 4-frame homepage set.
  - Render the button only when `cfg.cta_label` is set.
  - A frame with no `product_slug` renders inside a plain `div` instead of a `Link`.
- [ ] **Step 7: Season Board.** Render the wide tile's button `span` only when `cfg.lookbook_cta` is set. The tile link stays (default `'/lookbook'`, which now lands on the Journal section).
- [ ] **Step 8: Links.**
  - Footer: remove the `Lookbook` and `About the brand` entries.
  - Navbar phone menu: remove the `LOOKBOOK` and `ABOUT` links.
  - `sitemap.xml`: remove the `/lookbook` `<url>` block.
  - `links.ts`: the `/lookbook` label becomes `'Lookbook (Journal section on the homepage)'`.
  - `AdminCMS.tsx`: remove `lookbook, ` from the SEO page-slug hint.
- [ ] **Step 9: Run** `npx vitest run` and `npx tsc --noEmit -p tsconfig.app.json`. Expected: all tests pass, and nothing references `pages/Lookbook`.

### Task 5: Verify everything and show the user

- [ ] **Step 1:** Run `npx vitest run` (expect all pass) and `npm run build` (expect success).
- [ ] **Step 2:** Take Playwright screenshots against the dev server, with scrollbars visible (`ignoreDefaultArgs: ['--hide-scrollbars']`), at 1366×768 and 390×844. Save them to the session scratchpad under `after/`:
  - header and logo
  - Bestsellers grid
  - the last screen of Split Scroll
  - the top of Categories
  - the bottom of Photo Shuffle
  - Journal
  - `/lookbook`: the URL ends at `/` and the Journal section is in view
  - clicking the Photo Shuffle panel while on `/`: the Journal section is in view (Review Focus 3)
  - `/admin`: the page scrollbar is present (Review Focus 4)
  - `/shop` at 390px: no card overflows (Review Focus 1)
- [ ] **Step 3:** Compare the screenshots with the user's screenshots for points 1–8, then show the before/after pairs to the user. Ask for the go-ahead to commit and deploy.

### Task 6: Live content changes (only after deploy and the user's OK)

**Files:**
- Create: `docs/superpowers/backups/2026-12-02-homepage-content-before.json` (backup, uncommitted)

- [ ] **Step 1: Back up.** Run `node --env-file=.env scripts/db-apply.mjs --sql "<select>"` and save the output to the backup file. The select is: `select id, section_type, is_visible, config from website_sections where id in (...)`, plus `select * from mega_menu_tabs where custom_href in ('/lookbook','/about')`.
- [ ] **Step 2: Apply** in one transaction with `db-apply.mjs --sql`, by id:
  - `website_sections.is_visible=false` for `333e2682-ad6f-4635-b04a-2b6d0b79105d` (Colour Stories), `0bd53bf6-1199-48f5-a751-359483b8945f` (Standing Look) and `9144ca22-6d68-4e84-b953-bdebdaf0c0b6` (Phone Showcase)
  - `mega_menu_tabs.is_active=false` for `9c6d2900-9c13-4f50-bfc5-f3cc5080357c` (LOOKBOOK) and `e56e234a-6558-4d5e-8ceb-67d99a46f2c7` (ABOUT)
  - `config = jsonb_set(config, '{cta_label}', '""')` on `c1b6505f-1a76-4bf4-ad21-c73fa715ad8d` (Journal)
  - `config = jsonb_set(config, '{lookbook_cta}', '""')` on `3b8879fc-f571-49cc-8ece-9082285f6a7c` (Season Board)
- [ ] **Step 3: Verify.** Re-read the rows (expect the new values). Load the live homepage: 18 sections, nav = Shop all + 5 categories + Sign in, and no empty white or red button boxes.
