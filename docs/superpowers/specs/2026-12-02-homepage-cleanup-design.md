# Homepage clean-up — design (approved 2026-12-02)

## Why
The team reviewed the live site: it reads like an editorial, is too long, repeats the
lookbook and several layouts, and has visual bugs (cut-off buttons, invisible logo,
inconsistent hearts, a grid gap). Goal: a shorter homepage that reads more like an
e-commerce store. Small, targeted changes only. Animations stay unchanged.

## Goals
1. Header: red bar reaches the right edge; logo clearly visible.
2. Product cards: heart in the same place on every card; Bestsellers grid has no gap.
3. Split Scroll → Categories: clean ending; no floating photos on Categories.
4. Photo Shuffle: LOOKBOOK tag and "Shop the look" button fully visible.
5. /lookbook page removed; lookbook lives only in the homepage Journal section.
6. Colour Stories, Standing Look and Phone Showcase removed from the homepage.

## Non-goals / anti-goals
- No redesign, no new sections, no animation changes.
- Billing app untouched.
- Test catalogue data (categories "HI THERE BRHU", "YO CAT"; products "yo cat yooo",
  "qwerty") untouched — the team deactivates it in admin.
- No commit, push or deploy without the user's go-ahead.

## Decisions (the user's)
- Point 9 = Phone Showcase section → removed.
- Lookbook: keep only the Journal section; /lookbook page, nav/footer links and the other
  "Open the lookbook" buttons go. Admin → Lookbook stays (feeds Journal photos).
- Photo Shuffle stays exactly as is (tag + button kept); only made visible.
- Remove = **hide only**: sections switched off (`is_visible=false`), still listed in
  Admin → CMS and can be switched back on. No section code deleted.
- ABOUT nav tab switched off too (/about has no page); phone-menu and footer About links removed.
- Claude runs the live content changes (one script, backup first), after the new code is live.

## Approach
One sensible way: the homepage is fully driven by `website_sections` (Admin → CMS) and the
nav by `mega_menu_tabs` (Admin → Mega Menu), so removals are data switches; visual fixes are
small edits in the section/layout components. Deleting section code was rejected by the
user (hide only). Pointing lookbook buttons to Shop was rejected (Photo Shuffle stays as is).

## Live content changes (after deploy; JSON backup first)
- `website_sections` (home): `is_visible=false` for `colour_story`, `standing_look`, `phone_showcase`.
- `mega_menu_tabs`: `is_active=false` for LOOKBOOK (`/lookbook`) and ABOUT (`/about`).
- `website_sections` config: `lookbook.cta_label = ''`, `polka_bento.lookbook_cta = ''`.

## Code changes
1. Storefront hides the page scrollbar (admin keeps it) so the fixed red header spans the
   full width.
2. Logo: same Cloudinary image with transparent padding trimmed (`e_trim`); one shared
   constant used by Navbar, Admin sidebar and Auth pages.
3. ProductCard (site-wide): heart moves out of the photo into the name/price row, next to
   the basket button.
4. Bestsellers desktop grid: row 3 fills all 4 columns.
5. Split Scroll: stop the red text texture showing through the product column; last row of
   products lines up; torn paper edge at the bottom like other sections.
6. Categories: remove the two floating photos over the heading.
7. Photo Shuffle: lift the tag + button clear of the bottom torn edge.
8. `/lookbook` route redirects to the homepage Journal section; Lookbook page component
   removed; removed from footer, phone menu and sitemap. Journal button and Season Board
   wide-tile button render only when they have text. Journal photos without a product
   don't link anywhere.
9. Admin: link picker's "Lookbook" option labelled as the homepage Journal section; CMS SEO
   hint no longer lists the lookbook page.

## Verification
Unit tests + production build pass; before/after screenshots at laptop (1366×768) and phone
(390×844) widths for every touched section; /lookbook lands on the Journal section.

## Left to the builder
Exact spacing values, how the redirect finds the Journal section, and how the storefront
scopes the scrollbar rule.
