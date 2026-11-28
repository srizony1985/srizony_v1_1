# Srizony v1.1 — source-code remediation and audit report

**Audit date:** 2026-11-28  
**Input:** `srizony_v1_1-main.zip`  
**Scope:** Static source review and targeted code changes. The application was not started, deployed, or connected to production services. No Vercel usage data or live database state was inspected.

## Executive summary

The source archive has been cleaned of the `drive-data/legacy-quarantine/` directory and its embedded ZIP/JSON exports. `.gitignore` now excludes everything in `drive-data/` except its explanatory README. Database maintenance scripts now display the target database/host and require explicit target confirmation; the API-based demo writer scripts have a separate host confirmation. Public-request caching, visitor tracking, provider-health polling, website-essentials separation, and Google Drive JSON mirror versioning have also been improved.

The remaining high-priority actions are operational and cannot be completed from this source ZIP: purge any exposed files from repository history and shared storage, rotate live credentials, capture Vercel metrics, and test the app against the intended production/staging environment. A few requested code changes are also still open; those are called out below rather than described as completed.

**Test evidence:** all 333 `tests/*.test.mjs` tests pass; all `.js` and `.mjs` files under `scripts/` and `lib/` pass `node --check`. This is not a TypeScript typecheck, Next.js build, browser test, integration test, or production verification.

## Status legend

- **[x] Done in this project copy** — the corresponding source/archive change is present.
- **[~] Partial** — some of the requested work is implemented, but a material part remains or needs runtime verification.
- **[ ] Not done** — not completed in this source-only task.

---

## 1. URGENT: DATA SAFETY

| Checklist item | Status | Audit feedback |
|---|---:|---|
| Remove `drive-data/legacy-quarantine/`, including its ZIP, from the project | **[x]** | The entire directory and its raw ZIP/JSON exports are absent from the cleaned project copy and output archive. `drive-data/README.md` explains that the directory is for private local exports only. |
| Remove the same material from shared copies / secure anything still needed | **[ ]** | Only the uploaded source ZIP and this working copy were available. The original uploaded attachment, any Git remote, shared drives, backups, or other copies have not been deleted or inspected. Locate and remove or securely restrict those copies separately. |
| Check Git history and purge if committed | **[ ]** | The supplied ZIP contains no `.git` directory, so repository history and remote branches could not be inspected or rewritten. Check all branches/tags and CI artifacts in the actual repository. If the files were committed, rewrite history and force-push after coordinating with collaborators. |
| Reset affected admin/CMS passwords and assess other accounts | **[ ]** | No live credentials or database connection were available, so no account passwords were reset. The legacy snapshot review found **2 historical `cms_users` rows containing password hashes** and **0 rows in the legacy `admin_users` table**. This does not establish the live account inventory; reset affected CMS/admin accounts in the live system and review all current user tables/sessions/API credentials. Do not reuse hashes from the removed snapshot. |
| Exclude private `drive-data/` contents in `.gitignore` | **[x]** | `/drive-data/**` is ignored; only `/drive-data/README.md` is re-included. This excludes future nested files and exports by default. |
| Require explicit database target and show host in scripts that write to a DB | **[x]** | Added shared target-safety helpers. Guarded direct database maintenance, migration, seed, reset, restore, backup-mirror/export and cleanup writers. The confirmation displays the database name and hostname without credentials and requires `--confirm-target DATABASE@HOST`; when both `DATABASE_URL` and `BACKUP_DATABASE_URL` are configured, both distinct targets must be confirmed. The API-based demo seed/remove scripts also print their app host and require an explicit host confirmation before writing. |
| Check both database URLs before running any writer | **[x]** | The common guard inspects both configured URLs before proceeding and reports the resolved targets without printing secrets. `scripts/run-db-workflow.mjs` forwards target confirmations to its child scripts. This is a source-level guard; no production command was run. |

**Critical follow-up:** treat the historical CMS password hashes as exposed until proven otherwise. Clean copies from other locations and rotate live credentials even though the source archive is now sanitized.

## 2. BEFORE PERFORMANCE CHANGES

| Checklist item | Status | Audit feedback |
|---|---:|---|
| Record 7 days of Vercel Active CPU and invocations per route, including middleware | **[ ]** | Not measured. No Vercel account/project usage data was accessed. Capture a normal-traffic baseline before attributing savings to these source changes. |
| Check Vercel plan and Hobby eligibility for a donation site | **[~]** | The deployed team's plan is unknown. Current Vercel Terms of Service (updated 2026-10-19) restrict Hobby to personal or non-commercial use. The current Fair Use page was updated 2026-11-12 and no longer contains the old explicit donation carve-out. Therefore, do not assume a donation button is exempt; ask Vercel Support to confirm the foundation's exact use case. If the deployment is used for paid professional work or another commercial purpose, use an eligible paid plan. Sources: https://vercel.com/legal/terms and https://vercel.com/docs/limits/fair-use-guidelines |

## 3. QUICK CPU SAVINGS

| Checklist item | Status | Audit feedback |
|---|---:|---|
| Narrow `proxy.ts` matcher | **[x]** | Matcher now excludes API requests, Next static assets, common metadata files, and file-like paths; it retains the pathname header behavior for document routes. |
| Wrap page snapshot lookup in React `cache()` | **[x]** | The request-level public snapshot lookup is wrapped in React `cache()` in `lib/site.ts`. |
| Raise the 60-second public cache to about one hour | **[x]** | Public site document, global document, navigation, and snapshot cache revalidation have been raised to 3,600 seconds. |
| Reject unknown paths before building a snapshot | **[x]** | The public snapshot lookup resolves and validates the requested path against navigation/built-in route rules before constructing the full page snapshot. |
| Add Vercel firewall rules for bot probes | **[ ]** | Not configured; Vercel dashboard access was not available. Source-side bot filtering in visitor tracking is not a replacement for WAF/firewall rules. |
| Sample visitor tracking, filter bots, and limit request rates | **[x]** | `app/api/visitors/route.ts` filters common bot/prefetch user agents, deterministically samples 25% of visitor IDs, and applies per-visitor and per-IP request limits before analytics writes. |
| Remove or sample CSP reports | **[x]** | CSP report ingestion is disabled; the endpoint returns 204 without parsing, logging, or persisting reports. |
| Serve map boundaries as a static file | **[ ]** | Not completed. `app/api/map-boundaries/route.ts` still fetches the pinned geoBoundaries ADM2/ADM0 files at request time and caches the API response. Static bundling/local delivery remains open. |
| Poll admin health every 5 minutes or on demand, only while visible | **[x]** | Provider health polling in the admin shell is throttled to five minutes, pauses while the document is hidden, and refreshes on visibility/focus. |
| Add CDN caching for `/api/site`, growth tree, and public media; do not cache private media/login responses | **[x]** | Public site and growth-tree responses use shared-cache headers with one-hour CDN freshness and stale-while-revalidate. Public media responses have short shared-cache windows. Private media and authentication-specific responses remain private/no-store. |
| Move website-essentials drafts to a private route and cache the public response | **[x]** | Public `GET /api/website-essentials` returns published staff only with a one-hour shared cache. Admin GET/PUT moved to `/api/admin/website-essentials`, protected by `requireAdmin` and `private, no-store` headers. Client admin API references were updated. |

## 4. STRUCTURAL CHANGES

| Checklist item | Status | Audit feedback |
|---|---:|---|
| Stop loading page data twice on a visitor's page transition | **[~]** | The catch-all page no longer builds a full public snapshot for its page body; route transitions use the page-specific API payload, while React request caching coalesces repeated server reads in a render. Metadata and the root layout still need data for their separate responsibilities, so runtime profiling is still required to verify the reduction end to end. |
| Decide whether changing language changes the URL | **[x]** | Decision recorded in `docs/LANGUAGE_URL_DECISION.md`: switching the language preference does not rewrite the current URL; explicit `/bn` aliases remain supported. |
| Make public pages static or ISR | **[ ]** | Not completed. Public routes/layout still have dynamic request dependencies (including request headers/cookies); converting to static/ISR needs a separate locale/session rendering design and build/runtime verification. |
| Send the browser only the page data it uses | **[x]** | Client page transitions use the page view response rather than a full global/site snapshot. Initial root-layout hydration still supplies the global shell data needed on first load. |
| Move database writes and schema checks out of read requests | **[~]** | The request-time navigation/typography schema ensure was removed from the public read path; schema changes are expected through migrations/admin maintenance. A full live route audit and integration test were not possible, so this is not certified for every GET handler. |

## 5. GOOGLE DRIVE FALLBACK

| Checklist item | Status | Audit feedback |
|---|---:|---|
| Use versioned files, switch manifest last, and keep last good copy within the age limit | **[x]** | The JSON mirror exporter creates immutable revision/hash-named files, verifies uploaded content, and writes the manifest only after the table versions are present. Older versions are not overwritten. Runtime reads follow the manifest's `file` pointer, validate the digest/schema, and reject snapshots older than the configured maximum age (default 168 hours / 7 days). |
| Briefly skip Neon after repeated failures, then try it again | **[x]** | Neon connection failures use a bounded retry path; after repeated transient failures the circuit opens for 30 seconds and then permits a half-open probe. Retry logic avoids replaying operations when a write outcome may be uncertain. |
| Do not download unchanged files again | **[x]** | The exporter checks existing versioned file metadata/hash and reuses a matching version rather than uploading a duplicate or downloading it again. |
| Store images separately instead of inside one JSON file | **[ ]** | Not completed. The JSON mirror still includes image payloads/base64 within media snapshot data. Split media binaries into independently versioned objects and keep only metadata/references in the table JSON. |
| Add fallback for SDG steps | **[x]** | SDG-step reads now return the local fallback when Neon is unavailable or the database has no usable rows. |
| Export only data needed by fallback, without removing disaster-recovery backups | **[ ]** | Not completed. The mirror remains a broad table export rather than a purpose-built fallback-only dataset. Existing full disaster-recovery backup scripts were left in place; no full backup was deleted. |
| Test read-only Drive access for the app | **[ ]** | Runtime Drive scope was narrowed to `drive.readonly`, while separate backup scripts retain write scope. A real OAuth/service-account read test was not possible without credentials and access to the configured Drive folder. |

## 6. CLEANUP

| Checklist item | Status | Audit feedback |
|---|---:|---|
| Fix or remove retry wrapper that did no retries | **[x]** | `withDbRetry` now performs a bounded retry for eligible transient connection failures, then uses a short circuit-breaker window after repeated failures. |
| Reduce server loading of large `data.ts` | **[ ]** | Not completed. The large `data/data.ts` fallback module is still imported by server-side fallback paths. |
| Reduce repeated SQL | **[ ]** | Not completed. No broad SQL query consolidation was attempted without runtime profiling and database-backed tests. |
| Retest `/api/admin/entities` and `/api/admin/form-users` | **[ ]** | Source was reviewed, but neither route was run against a database or authenticated session. They require runtime regression tests. |
| Check whether both Neon image hosts are still needed | **[~]** | `next.config.ts` still allow-lists two Neon storage hosts. The removed legacy snapshot contained image references to one historical Neon host; that does not prove whether the second host is still needed or whether either is used by the live database. Validate current media URLs and environment configuration before removing either host. |

---

## Files and areas changed

Key source changes include:

- `drive-data/` and `.gitignore` — removed raw quarantine contents and ignored private snapshots.
- `lib/db-target-safety.ts`, `scripts/lib/db-target-safety.mjs`, `scripts/run-db-workflow.mjs`, and database maintenance scripts — target display and explicit confirmations.
- `proxy.ts`, `lib/site.ts`, and `app/api/site/route.ts` — narrower proxy matching, request memoization, path validation, and public cache adjustments.
- `app/api/visitors/route.ts`, `app/api/security/csp-report/route.ts`, and `lib/publicRateLimit.ts` — analytics sampling and abuse controls; CSP reports discarded.
- `app/api/website-essentials/route.ts`, `app/api/admin/website-essentials/route.ts`, `lib/api/adminResources.ts`, and related API clients — public/private separation.
- `app/admin/dashboard/_components/Shell.tsx` — visible-tab, five-minute provider health polling.
- `lib/google/drive-snapshot.ts`, `lib/google/drive.ts`, and `scripts/backup-google-drive-json.mjs` — versioned, manifest-driven, read-only runtime fallback behavior.
- `lib/db/index.ts` — bounded Neon retry and circuit breaker.
- `docs/LANGUAGE_URL_DECISION.md`, `docs/DATABASE_TARGET_SAFETY.md`, `docs/LOCAL_DATA_RECOVERY_REPORT.md`, and `drive-data/README.md` — decisions and operating notes.

## Validation performed

| Check | Result |
|---|---|
| `node --test tests/*.test.mjs` | **333 passed, 0 failed** |
| `node --check` for all `.js` / `.mjs` files under `scripts/` and `lib/` | **Passed** |
| Check cleaned `drive-data/` contents | Only `drive-data/README.md` remains |
| Check for `.git` metadata in supplied project copy | None present |
| Next.js build / TypeScript typecheck / ESLint | Not run; dependencies are not installed in the supplied workspace |
| Browser, authenticated API and database integration tests | Not run |
| Vercel production usage measurements | Not run |

## Actions still required outside this ZIP

1. Delete or restrict the original uploaded archive and all other copies containing the quarantine exports; inspect shared drives, build artifacts, backups, and team folders.
2. Inspect the real Git repository history, branches, tags, and remotes. Purge the sensitive files from history if they were ever committed.
3. Reset current CMS/admin credentials, revoke old sessions/tokens as appropriate, and review the live user inventory. Do not rely on the legacy export for the current account list.
4. Capture at least seven days of Vercel Active CPU, invocations by route, and middleware metrics; record the deployed plan and ask Vercel Support about the donation use case under the current terms.
5. Configure Vercel firewall/WAF bot-probe rules and validate the deployment's cache behavior.
6. Complete static map-boundary delivery, split image bytes from JSON snapshots, and narrow the fallback export dataset.
7. Test read-only Drive access, both flagged admin routes, and the two Neon image hosts in a safe staging environment.
8. Complete a dependency-installed TypeScript check, lint, production build, browser smoke test, and database-backed integration tests before deployment.

**Important:** this report describes changes in the supplied project copy only. It does not certify that any remote, live, or shared copy has been cleaned, that credentials have been rotated, or that the production deployment is safe to release.

---

## Addendum — 2026-11-28: Page Builder typography, mobile showcase and Jobs refresh

The follow-up issues reported on 2026-11-28 were addressed in `UI_ADMIN_JOBS_FIX_AUDIT.md`.

- Added working light/dark text colour handling and independent typography for section eyebrow, heading, body, and each manual card title/description.
- Added per-section mobile arrangement and one/two-column controls for manual card, gallery and carousel showcases. Database collection sections retain their existing collection-layout controls.
- Removed the one-minute Jobs page refresh and paused idle refresh while a vacancy create/edit form is open. Idle refresh now runs every five minutes and on visible-window focus.
- Validation: 340/340 `.mjs` tests passed; JS/MJS syntax checks passed; TypeScript/TSX parser checks passed for the changed files. Full typecheck/build and live browser/database verification remain open because dependencies are not installed and no live environment was accessed.
