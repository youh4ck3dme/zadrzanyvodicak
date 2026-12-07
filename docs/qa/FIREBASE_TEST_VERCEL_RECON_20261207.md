# FIREBASE AUTH TEST REMEDIATION + VERCEL/FIREBASE RECON — 2026-12-07

Branch: `vibe/firebase-auth-test-fix-d52920` @ `a736f719e08c28f5d2e33a5ed3cde7dfa8689b96` (base main `422411ba…`)

## A. Firebase test remediation — PASS
- Reproduced on main: `CI=true bun run test:ci` → exit 1, **137 passed / 3 failed / 15 files**; failures: `popup success`, `popup-blocked → redirect fallback`, `unauthorized-domain` in `firebase-auth-flow.spec.ts`, all `FirebaseError auth/operation-not-supported-in-this-environment` from real `@firebase/auth` platform_node code.
- Root cause: `vi.mock('firebase/auth')` not hoisted above the static `import './firebase.service'` under the Angular `ng test` builder → real SDK bound.
- Fix (test-only): `vi.hoisted()` mock fns + dynamic `await import('./firebase.service')` after mock registration. Production auth code untouched.
- After: exit 0, **146/146 passed** (15 files, 0 failed/skipped), incl. 6 new edge tests (unknown error identity, popup-closed-by-user, operation-not-supported, repeat login w/o double redirect, missing Auth, redirect-result).
- `bun run check` exit 0; lint/build/verify/verify:dist/verify:zoom all exit 0. GitHub Actions: NOT_RUN.

## B. Vercel source integration — BLOCKED (no access in this environment)
- No `VERCEL_TOKEN`, no `vercel` CLI, no Vercel MCP tool → project `zadrzanyvodicak` config UNVERIFIED.
- Production https://zadrzanyvodicak.vorkei.com is LIVE but serves OLDER content (old "§ 70" stat card, "0,48 mg/l … § 289 TZ" wording) → consistent with deployment from a different/older source (possibly erikbabcan-commits fork).
- Manual steps for owner: Vercel Dashboard → project `zadrzanyvodicak` → Settings → Git → ensure connected repo = **youh4ck3dme/zadrzanyvodicak**, Production Branch = **main**; keep project ID, domains, env vars, build settings unchanged. Do NOT create a second project. Then redeploy from main.

## C. Firebase OAuth audit — PARTIAL (HTTP only)
- `https://cosy-app-cc1a6.firebaseapp.com/__/auth/handler` reachable (returns "missing initial state" page — expected for direct GET; NOT proof of OAuth flow).
- Google OIDC discovery `https://accounts.google.com/.well-known/openid-configuration` → 200, valid config.
- UNVERIFIED (require Console access): Authentication enabled, Google provider enabled, authorized domains include `zadrzanyvodicak.vorkei.com` + `localhost`, OAuth redirect URI `https://cosy-app-cc1a6.firebaseapp.com/__/auth/handler`, client ID match, CSP allows Google/Firebase endpoints.

## D. Deployment — NOT AUTHORIZED / BLOCKED
- No preview or production deployment performed (no Vercel access; production deploy requires explicit user approval). Rollback target: unknown (deployment IDs not accessible without token).
- Note: content fixes R-16…R-20 (commit `1ad9381` on `feature/drugs-first-d52920`) are still NOT in main — need a follow-up merge.

## Final status: BLOCKED — EXTERNAL CONFIGURATION (Vercel token, Firebase Console) + APPROVAL REQUIRED for production deploy
EOF
git add -A && git commit -m 'docs(qa): firebase auth test remediation + vercel/firebase recon report' && git push origin vibe/firebase-auth-test-fix-d52920 2>&1 | tail -1 && git rev-parse HEAD && gh pr list --repo youh4ck3dme/zadrzanyvodicak --state open 2>&1