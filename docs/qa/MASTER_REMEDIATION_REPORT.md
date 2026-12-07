# MASTER_REMEDIATION_REPORT

## A. Executive summary

- CONFIRMED: 15 · FIXED: 12 · VERIFIED: 12 · BLOCKED: 2 (R-14 externá config, R-15 CI) · DEFERRED: 1 (R-13 právny review = publikačná brána)
- **Verified remediation rate = 12/15 = 80 %** (cieľ 50 % splnený)
- P0: 8/8 VERIFIED (R-13 je P0-legal NEEDS_REVIEW — blokované advokátom, nie kódom) · P1: 4/4 (R-14 BLOCKED externé)

## B. Hlavné opravy (toto kolo)

- R-08: § 91(4) 30-dňová lehota sa počíta iba pri `evidenceSourceStatus === 'document_verified'` + referencia rozhodnutia + platné dátumy; user-declared → null (3 nové testy)

## C. Test report (lokálne, skutočné)

- npm run lint → exit 0 · CI=true npm run test:ci → exit 0, **108 passed / 0 failed / 0 skipped** · npm run build → exit 0 (31 prerendered) · npm run verify → exit 0 · npm run verify:dist → exit 0
- GitHub Actions: 0 runs — netvrdené

## D. Zostávajúce

- R-13: nezávislý právny review článkov (publikačná brána) — NEEDS_REVIEW
- R-14: Firebase Console authorized domains — BLOCKED externálne
- R-15: žiadne CI workflow runs — BLOCKED

## E. Release readiness

Code: PASS · Legal engine: PASS (interpretácie NEEDS_REVIEW) · Legal content: LEGAL REVIEW REQUIRED · Auth: EXTERNAL CONFIG REQUIRED · Security: PASS (CSP nezmenené) · Tests: PASS (lokálne) · Production: NOT DEPLOYED

## F. Odporúčanie

Pripravené na nezávislý review; merge až po odblokovaní R-13/R-14. PR #6/#7/#8 zostávajú otvorené.
