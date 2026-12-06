# Zoom Lock Acceptance — ZADRZANYVODICAK

## Scope and audit findings

- Framework: Angular 21, responsive web application/PWA with SSR and prerendering.
- Existing viewport: `width=device-width, initial-scale=1, viewport-fit=cover`; retained unchanged.
- Source search found no page-level `+` / `−` zoom controls, custom zoom toolbar, zoom slider, or custom page zoom handlers.
- No Playwright configuration or Playwright/Puppeteer dependency is present in this repository.

## Implemented

- Added `touch-action: pan-x pan-y` to the root `html` element.
- This keeps horizontal and vertical panning/scrolling available while opting out of pinch-zoom and double-tap zoom where the browser honors root `touch-action` for viewport gestures.
- Did not add `user-scalable=no` or `maximum-scale`; browser accessibility scaling is not deliberately restricted.
- Did not intercept Ctrl/Cmd `+`, `-`, or `0`. Browser/OS zoom shortcuts are outside reliable page-level control and should remain available for accessibility.
- Did not alter arithmetic plus/minus controls or component-specific map/chart/document interactions.
- Added `npm run verify:zoom` static configuration validation.

## Automated verification

| Check | Result | Evidence |
|---|---|---|
| `node scripts/verify-zoom-lock.mjs` | PASS | Viewport and root `touch-action` assertions passed |
| `bun run test:ci` | PASS | 8 test files, 28 tests passed, 0 failed |
| `bun run build` | PASS | Production browser/server bundles generated; 31 routes prerendered |
| `bun run verify` | PASS | All repository integrity checks passed |
| `bun run verify:dist` | PASS | All prerendered route/SEO regression checks passed |
| `git diff --check` | PASS | No whitespace errors |
| `bun run lint` | PASS | Removed the unused `inject` import from `src/app/core/blog.ts` |
| Playwright E2E | NOT AVAILABLE | No Playwright configuration or dependency in repository |

The first test run was executed concurrently with a production build and produced three 5-second test timeouts. The test suite was rerun after the build process was stopped; the isolated rerun passed 28/28. After removing the unrelated unused import flagged by lint, lint and the complete 28-test suite were run again and both passed.

Production build emitted existing warnings: initial bundle exceeds the configured 550 kB warning budget (1.00 MB total), and Firebase Firestore's `@grpc/grpc-js` / `@grpc/proto-loader` dependencies are CommonJS. Build nevertheless completed successfully.

## Manual device verification still required

- iOS Safari (browser and installed PWA): pinch and double-tap behavior.
- Android Chrome (browser and installed PWA): pinch and double-tap behavior.
- Confirm normal vertical/horizontal scrolling and all form controls remain usable.
- Confirm keyboard/browser chrome zoom remains available.

CSS `touch-action` support and browser-level gesture handling vary, especially across iOS Safari versions and installed PWA modes. The website cannot guarantee disabling browser chrome zoom, OS accessibility magnification, or keyboard shortcuts. User accessibility settings may override page behavior.

## Final status

**Implementation:** COMPLETE in this working branch.

**Automated checks:** lint PASS; unit tests 28/28 PASS; zoom/integrity/distribution checks PASS. Playwright and physical-device gesture tests remain unverified.

**Production:** NOT DEPLOYED.
