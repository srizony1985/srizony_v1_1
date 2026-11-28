# Srizony v1.1 — Runtime 500 and Mobile Showcase Fix Audit

**Date:** 2026-11-28  
**Scope:** Source-level fixes based on the reported homepage runtime error and the mobile showcase settings not appearing on the public homepage.

## 1. Homepage `GET /` 500 — fixed in source

**Reported error**

Next.js rejected a function in props crossing from a Server Component to a Client Component. The value was the public `global` object, which included `imageForSlug` as a function.

**Cause**

`lib/site.ts:getFallbackGlobal()` spread `systemData` into the public global snapshot. `systemData` is also a server-side lookup registry and contains the `imageForSlug` helper. The snapshot is passed from `app/layout.tsx` to `AppShell`, then into the client-side `SiteProvider` as `initialSite`.

**Change**

`getFallbackGlobal()` now destructures `imageForSlug` out of `systemData` before creating the public `PublicGlobal` payload. The server-side helper remains exported by `lib/cms/fallback-gateway.ts` for internal CMS image lookup; it is simply no longer included in serializable public props.

**Expected effect**

The fallback public snapshot no longer contains the function that triggered the Server-to-Client serialization exception.

## 2. Mobile showcase settings — renderer connection fixed

**Cause**

The Page Builder persisted mobile arrangement and mobile-column settings on the homepage `developmentAreas` section, but the public homepage uses a dedicated renderer (`components/home/DevelopmentAreas.tsx`) with the custom `.sf-areas-grid` class. The mobile CSS overrides only targeted `.sf-grid` and `.sf-scroller`, so the custom development-area cards ignored the saved mobile controls.

**Changes**

- The development-area card grid now outputs the saved `data-mobile-layout` value.
- It now exposes the saved `mobileColumns` value through `--sf-grid-columns-mobile`.
- The mobile CSS rules for `grid`, `list`, and `carousel` now include `.sf-areas-grid`.
- The Mission / Vision / Values pinned scroll-story no longer displays a generic card-grid control that its bespoke layout cannot use.

**Expected effect**

The development-area showcase can now follow the Page Builder mobile arrangement: theme default, 1- or 2-column grid, horizontal carousel, or single-column list. Desktop columns remain unchanged.

## 3. Validation performed

- JavaScript regression tests: **345 passed, 0 failed** (`node --test tests/*.test.mjs`).
- TypeScript/TSX syntax transpilation: passed for `lib/site.ts`, `components/home/DevelopmentAreas.tsx`, and `app/admin/dashboard/page-builder/page.tsx`.
- Node syntax checks: passed for JavaScript and MJS files under `scripts/` and `lib/`.
- Existing `drive-data/legacy-quarantine/` remains absent; `drive-data/` contains only its README.

## 4. Not verified in this environment

- Full `npx tsc --noEmit` and `next build` were not run because the project archive has no `node_modules` directory.
- The app was not started in a browser, so no live mobile viewport or production route smoke test was performed.
- No production database, Vercel deployment, or external Google Drive access was used.

## 5. Files changed

- `lib/site.ts`
- `components/home/DevelopmentAreas.tsx`
- `app/globals.css`
- `app/admin/dashboard/page-builder/page.tsx`
- `tests/page-builder-text-and-mobile-controls.test.mjs`
- `tests/public-snapshot-client-serialization.test.mjs` (new)
