# Color Inventory (`src/`)

Scan of all hard-coded color literals (`#hex`, `rgb()`/`rgba()`/`hsl()`), non-token Tailwind palette utilities (`bg-white`, `bg-black`, `text-white`, `bg-stone-*`, `bg-amber-*`, `bg-emerald-*`, `bg-rose-*`, `border-white/*`, etc.), inline style color literals, and SVG `fill`/`stroke` literals across `src/`.

> **Note:** Counts represent total hard-coded color token occurrences per file (a line containing both `bg-[#FAF6F0]` and `#FAF6F0` is counted for both the Tailwind arbitrary class and hex literal).

## Layout & Global Styles
- `src/app/globals.css` (74): Defines old brown/beige/champagne light & dark CSS variables, journey tone variables (`journey-tone-0..5`), and `rgba()` popover/chip values.
- `src/app/layout.tsx` (1): Sets `viewport.themeColor` to `#17120F`.
- `src/components/layout/PublicHeader.tsx` (16): Uses `text-white`, `text-white/80`, `bg-white/10`, and `border-white/*` in transparent dark header mode.
- `src/components/layout/PublicFooter.tsx` (75): Hard-codes light-beige/rose hex colors (`#F2E9DF`, `#E7D8C8`, `#2A1E1B`, `#B84A62`, `#9E3B52`, `#57534E`, `#25D366`, `#128C7E`) and `bg-white/85`.
- `src/components/wedding-date/wedding-date-picker.tsx` (4): Transparent variant uses `border-white/20`, `bg-black/40`, `text-white`, `hover:bg-black/60`.

## Shared UI (`src/components/ui`)
- `src/components/ui/dialog.tsx` (1): `DialogOverlay` uses `bg-black/40`.
- `src/components/ui/sheet.tsx` (1): `SheetOverlay` uses `bg-black/40`.

## Home
- `src/app/(public)/page.tsx` (219): Hard-codes `#FAF6F0`, `#EFE5DA`, `#FCECEF`, `#9E3B52`, `#B84A62`, `#2A1E1B`, `#6B625A`, `bg-white`, `text-white`, and Tailwind `stone`/`rose`/`amber`/`emerald`/`purple` utilities in the "How it works" section, hero search preview, and mock cards.
- `src/components/home/HomeHero.tsx` (3): Uses `data-theme="dark"` and a dark gradient scrim `from-black/65 via-black/40 to-[#17120F]` over the hero photo.
- `src/components/home/HeroCategoryWheel.tsx` (36): Defines per-category wheel hex/rgba colors (`HERO_WHEEL_CATEGORIES`), `#FBF8F3` strokes/borders, `ring-black/25`, and `from-black/75 via-black/15` vignette overlay.
- `src/components/home/BrideJourney.tsx` (6): SVG `fill`/`stroke` attributes reference `var(--journey-line)` and `var(--journey-bg)` CSS variables (no hard-coded hexes; journey tones live in `globals.css`).

## Services & Marketplace Cards
- `src/components/marketplace/provider-card.tsx` (98): Hard-codes `CATEGORY_VISUALS` gradients/text hexes, `bg-white`, `border-[#EFE5DA]`, `text-[#2A1E1B]`, `text-[#6B625A]`, `text-[#B84A62]`, `bg-emerald-600/90`, `fill-amber-400`, and `text-stone-500`.
- `src/app/(public)/services/page.tsx` (0): Uses semantic tokens (`bg-surface`, `text-text`, etc.).
- `src/app/(public)/services/[categorySlug]/page.tsx` (0): Uses semantic tokens (`bg-surface`, `bg-surface-raised`, `text-accent-text`, etc.).

## Provider Profile
- `src/app/(public)/providers/[slug]/page.tsx` (9): Top profile header forces `data-theme="dark"` with `from-black/80 via-[#17120F] to-[#17120F]` gradient and `text-white/*` / `border-white/20` classes.
- `src/components/marketplace/provider-gallery.tsx` (23): Uses `bg-black/*`, `text-white`, `border-neutral-800`, `text-neutral-300`, `ring-white` on gallery cards and lightbox modal.

## Auth / Account
- `src/app/login/page.tsx` (0 hard-coded colors; uses `data-theme="dark"` on hero panel).
- `src/app/account/**` (0): Uses semantic tokens throughout.

## Dashboards (Provider)
- `src/app/dashboard/**` (0): Uses semantic tokens throughout.

## Admin
- `src/app/admin/categories/categories-client.tsx` (1): Modal backdrop uses `bg-black/40`.
- `src/app/admin/providers/[id]/provider-detail-client.tsx` (5): Uses `text-white` (3 occurrences) on action buttons and `bg-black/40` (2 occurrences) on modal backdrops.
- `src/app/admin/subscriptions/page.tsx` (1): Uses `text-white` on active filter badge.

## Legal & Marketing Pages (`about`, `contact`, `join`, `privacy`, `terms`)
- `src/app/(public)/about/page.tsx` (0 hard-coded colors; top hero uses `data-theme="dark"`).
- `src/app/(public)/join/page.tsx` (0 hard-coded colors; top hero uses `data-theme="dark"`).
- `src/app/(public)/contact/page.tsx` (0): Uses semantic tokens.
- `src/app/(public)/privacy/page.tsx` (0): Uses semantic tokens.
- `src/app/(public)/terms/page.tsx` (0): Uses semantic tokens.

## Styleguide
- `src/app/styleguide/client.tsx` (68): Displays old brown/beige/champagne hex swatches in `LIGHT_TOKENS`, `DARK_TOKENS`, `CONTRAST_PAIRS`, and inline dark hero preview (`from-black/80 via-[#17120F] to-[#17120F]`).
