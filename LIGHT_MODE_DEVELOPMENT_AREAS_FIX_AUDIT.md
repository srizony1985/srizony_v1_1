# Srizony v1.1 — Light-mode development-area card contrast fix

Date: 2026-11-28

## Issue reproduced from supplied screenshot

In light mode, hovering or keyboard-focusing an Integrated Development Areas card reveals a dark navy description panel. The card title and description retained the dark CMS typography foreground, making both difficult to read against the navy panel.

## Root cause

The public Page Renderer wraps landing sections in `.cms-typography-scope`. The global CMS typography rules set heading/body foreground colors with selectors that outrank the base `.sf-area` component rules. The hover panel changes its background to `var(--sf-primary)` but did not have a sufficiently specific light-mode foreground override.

## Changes

File: `app/globals.css`

- Added a light-mode-only rule for `.sf-areas .sf-area:hover` and `:focus-visible` card titles (`.sf-h3`).
- Added the matching rule for `.sf-area-hint` descriptions.
- Both use `var(--sf-on-primary, #f5fbf7) !important` so the foreground wins against scoped CMS typography while keeping theme token support.
- Kept the existing navy hover panel, card layout, normal card colors, and dark-mode styles unchanged.

File: `tests/development-areas-light-mode-contrast.test.mjs`

- Added regression coverage for the light-mode hover/focus title foreground.
- Added regression coverage for the light-mode hover/focus description foreground.

## Validation

- Targeted light-mode regression tests: 2/2 passed.
- Full JavaScript regression suite: 351/351 passed.
- Full Next.js build, TypeScript typecheck, and browser visual verification: not run in this environment.

## Deployment note

After installing this archive, clear the Next.js build cache and rebuild so the updated global stylesheet is included:

```bash
rm -rf .next
npm run build
```
