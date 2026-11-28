# Srizony v1.1 — UI, typography, mobile showcase and Jobs fixes

**Date:** 2026-11-28  
**Source:** `srizony_v1_1-modified-donate-label-fix.zip`  
**Scope:** The four issues listed in the user's 2026-11-28 message.

## Checklist result

| Requested issue | Result | Implementation |
|---|---|---|
| UI — select text colours | **Done** | Kept the native colour picker and repaired the rendering/persistence path so colour selections apply to the exact text node. Light and dark colour overrides are normalized and emitted as theme-specific CSS variables. Contrast adjustment remains enabled for readability. |
| Admin — mobile card showcase columns/layout | **Done** | Added Page Builder controls for manual card, gallery and carousel sections: theme default, grid, horizontal carousel, or single-column list; grid supports one or two mobile columns. Existing desktop columns are unchanged. Collection-backed sections continue using their existing collection controls. |
| Content-based typography — individual section text and card text | **Done** | Added independent typography settings for a section eyebrow, heading, and body/lead. Added independent title and description typography for each manual card/carousel item. Font family, weight, scale, colour, letter spacing, and line height are saved with the page content and applied to the corresponding text nodes. Dark-mode overrides are preserved. |
| Admin Jobs — auto reload while creating a job | **Done** | Removed the 60-second vacancy refresh timer from the Jobs page shell. Moved idle refresh into the vacancy workspace, where it is disabled while create/edit mode is active or data is loading. Idle polling is reduced to five minutes; a visible-window focus refresh is retained. Explicit post-save refresh behavior remains. |

## Files changed

- `types/entityType.ts` — extended section and card item typography and manual mobile layout types.
- `lib/cms/typography.ts` — validates and retains nested dark-mode typography; outputs separate light/dark font, scale, spacing, line-height and contrast-aware colour variables.
- `app/globals.css` — applies typography to the exact heading/body node and switches variables by light/dark mode; retains the existing mobile grid/carousel/list rules.
- `components/ui/SectionHeading.tsx` — supports independent eyebrow, heading and lead typography.
- `components/pages/SectionContent.tsx` — passes section typography into headings/body copy, applies card title/description styles, and resolves manual mobile layout settings.
- `app/admin/dashboard/page-builder/page.tsx` — adds section-role and per-card typography editors plus manual mobile showcase controls.
- `app/admin/dashboard/jobs/page.tsx` — removes page-level timed vacancy refresh.
- `app/admin/dashboard/_components/LifecycleWorkspace.tsx` — adds idle-only refresh and pauses it while a vacancy editor is active.
- `tests/page-builder-text-and-mobile-controls.test.mjs` — new Page Builder, rendering and dark-mode contracts.
- `tests/jobs-four-tab-contract.test.mjs` — added a regression contract for stopping refresh during create/edit.
- `tests/admin-typography-consistency.test.mjs` and `tests/cms-mobile-layout-and-user-actions.test.mjs` — added/updated typography and mobile-layout contracts.

## Validation performed

- **340/340** tests passed with `node --test tests/*.test.mjs`.
- All JavaScript and MJS files under `scripts/` and `lib/` passed `node --check`.
- TypeScript parser validation passed for all eight changed `.ts`/`.tsx` source files.
- Executed the typography normalizer directly using the TypeScript transpiler and a local contrast-function stub. Verified nested dark colour, font weight and font size survive normalization and produce the expected light/dark variables.
- Verified the previously completed Bengali Donate fallback (`এখনই দান করুন`) remains in the project.
- Verified `drive-data/legacy-quarantine/` remains absent from the project.

## Not verified / limitations

- `node_modules` is not present in the supplied archive. Therefore `tsc --noEmit`, Next.js build, ESLint, and the full `test:functional` command could not be completed. A direct `tsc --noEmit` attempt stopped with missing dependency/type declarations (including React/Next/Node types); this is an environment limitation, not a successful typecheck.
- The app was not started in a browser. The Page Builder controls and Jobs editor behavior were source-validated and regression-tested, but not manually exercised against a live CMS.
- No live database or Vercel deployment was accessed. Existing saved records are preserved through additive JSON fields, but the new controls should be exercised against a staging CMS before production deployment.

## User verification steps after installing dependencies

1. Open **Admin → Page Builder**, edit a page section, and open **Typography**. Set the section, eyebrow, heading, and body styles independently; save and check both light and dark public themes.
2. Expand a manual card in the section editor. Set a title colour/font/size and a separate description style; confirm sibling cards remain unchanged.
3. For manual Cards, Gallery, or Carousel sections, open the section layout options. Set Mobile arrangement to **Grid** and try one and two columns, then test Carousel and List on a narrow viewport.
4. Open **Admin → Jobs → Vacancies → Create vacancy**. Leave the editor open beyond five minutes and confirm the draft stays in place. Save or close it and confirm the list refreshes normally.
5. Run `npm ci`, `npm run test:functional`, `npx tsc --noEmit`, and `npm run build` in the project environment.
