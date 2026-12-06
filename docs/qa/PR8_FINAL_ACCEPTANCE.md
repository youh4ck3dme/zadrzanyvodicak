# PR #8 — FINAL ACCEPTANCE (docs-only audit + code verification)

PR: https://github.com/youh4ck3dme/zadrzanyvodicak/pull/8
Head SHA: `01d640781d29041af6d6a73cf370c573af35edf1` · Base: `41c885dc9e696fc25f18d3c13fbd5d43fc26fc75`
State: OPEN · MERGEABLE · reviewDecision APPROVED · 0 review comments

## Scope (5 files)
- `src/app/core/firebase.service.ts` — popup→redirect fallback, `shouldFallbackToRedirect` (NO fallback on `auth/unauthorized-domain`), redirect-result handling
- `src/app/core/firebase-auth.spec.ts`, `firebase-auth-flow.spec.ts` — mocked firebase/auth flow tests (popup success, blocked→redirect, unauthorized-domain→no redirect, redirect result success/error)
- `vercel.json` — CSP connect-src/frame-src for Google domains (no weakening of other directives)
- `src/app/core/blog.ts` — one-line unused-import lint fix (byte-identical to PR #7's change → no merge conflict)

## Verification
- Code inspection: unauthorized-domain → configuration message, never redirect; fallback only for popup-blocked/unsupported
- Local gates on PR #7 branch (superset, includes blog.ts identical change): lint exit 0, tests **114/114** exit 0, build exit 0
- GitHub Actions: **NOT_RUN** — zero workflow runs against this head SHA

## External blocker (BLOCKED, not verifiable from repo)
- Firebase Console authorized domains (`zadrzanyvodicak.vorkei.com`, localhost) and OAuth redirect URI `https://cosy-app-cc1a6.firebaseapp.com/__/auth/handler` — must be configured manually in Firebase Console. PR description documents this.

## Verdict: PASS (code) — merge BLOCKED by sandbox (mutating GitHub API denied)
