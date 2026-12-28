# Bilingual site (English default, Arabic)

## Intent
Visitors get the whole site in English by default and can switch to Arabic. Approved by the owner on 2026-12-29.

## Rules
- English pages: every label in English, left to right. Arabic pages: every label in Arabic, right to left.
- English lives at the normal URLs (`/services`), Arabic under `/ar` (`/ar/services`). `/en/...` redirects to the unprefixed URL.
- The logo is identical in both languages. Running text says "Youm El-Farah" in English and "يوم الفرح" in Arabic.
- Covers public pages, account, provider dashboard, admin, form errors, metadata and sitemap.
- Text typed by providers and visitors (names, bios, offers, reviews) is shown as written.
- Arabic copy stays exactly as it is today.

## Approaches
1. `[lang]` route segment plus a proxy rewrite (chosen): both languages are indexable and the public pages keep their 5-minute caching.
2. Read the locale from a request header without moving routes: less churn, but every public page becomes dynamic.
3. Cookie only, same URL: simplest, but search engines would see English only.

## Translation
The existing Arabic string is the lookup key (`t("الرئيسية")`); `src/i18n/en.ts` maps it to English. Arabic needs no dictionary. `{0}`, `{1}` mark interpolated values. A test fails if any string passed through `t` has no English entry.

Category names have no English column in the database. English names come from a slug map with the humanised slug as fallback, so no database change is needed.

## Plan
1. Foundation: `src/i18n/*`, proxy rewrite, move routes under `src/app/[lang]`, `LocaleLink`, header switch, English heading font.
2. Wrap strings (TypeScript AST codemod, then hand fixes for module-level constants, lib messages, dates and numbers).
3. Write `src/i18n/en.ts`; add the coverage test.
4. Verify: `tsc`, `vitest`, `next build`, and a browser pass over both languages looking for leftover Arabic on English pages.

## Review focus
- A link, redirect or `returnTo` that drops `/ar` and flips the visitor to English.
- Server error messages and toasts arriving in the wrong language.
- Stale ISR pages after an edit because only one language was revalidated.
- Session protection on `/ar/account`, `/ar/dashboard`, `/ar/admin`.
- Module-level constants translated once and frozen in one language.
