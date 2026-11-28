# Srizony v1.1 — CMS button editing completion

Date: 2026-11-28

## Completed

### Admin Page Builder

For each supported page section, the **Actions & routes** tab exposes:
- Show or hide the section's buttons.
- Primary, secondary, or primary + secondary mode.
- English and Bengali labels.
- Internal route, external URL, or page-anchor action.
- Destination/URL for each visible button.
- Independent visual variants for primary and secondary buttons: theme primary, accent, ghost, outline, and light outline.

The settings are saved inside the existing `section.buttonConfig` CMS page JSON. No SQL migration is required for these optional JSON properties.

### Public renderers

- Shared `SectionActions` now consumes labels, destinations, action types, and visual variants consistently.
- News Rail no longer hardcodes its CTA destination to `/news`; it uses the saved CMS button configuration.
- Success Stories Gallery no longer hardcodes `/success-stories` or its button label; it uses the saved configuration with the previous default as a fallback when no configuration exists.
- Growth section now uses the shared button renderer.
- Generic CTA and Donate sections honor the admin-selected primary and secondary visual variants.
- Existing default button appearances are retained when no custom variant has been saved.

### Regression coverage

- Added `tests/page-builder-button-editing.test.mjs`.
- Updated two older source-contract tests that asserted the now-removed hardcoded News/Success Stories button behavior.

## How to use

1. Open **Admin → Page Builder**.
2. Select the page and expand the section whose button you want to change.
3. Open **Actions & routes**.
4. Choose whether to show the button, the button mode, bilingual label, action, destination and visual style.
5. Use **Save all** in the Page Builder workspace header.

The public renderer reads the saved CMS page snapshot, so the visible button reflects the saved values after the page cache is refreshed by the existing save flow.

## Validation

- JavaScript regression suite: **349/349 passed** (`node --test tests/*.test.mjs`).
- TypeScript/TSX syntax transpilation: passed for all 8 changed TypeScript/TSX files using the globally installed TypeScript transpiler.
- Full `tsc --noEmit`, Next.js production build and browser/production verification: not run because this extracted project archive does not include `node_modules` or production credentials.

## Scope note

The homepage Hero is currently an image carousel with slide title/description links; it does not render a separate CTA button. The legacy `homeHero.primaryAction` and `secondaryAction` data fields are not used by the current Hero component. This change completes editing for the section buttons that are actually rendered; it does not introduce a new CTA into the Hero layout.
