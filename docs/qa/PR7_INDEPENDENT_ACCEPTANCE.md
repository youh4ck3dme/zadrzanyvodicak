# PR7_INDEPENDENT_ACCEPTANCE

Dátum: 2026-12-06 · PR #7 · HEAD overený: cb56178d… (pred zmenami), čistý strom, PR open/unmerged.

## 1. Git state

HEAD = cb56178d42aab9b591e91c35d808e597cdd1753b ✓, working tree clean ✓, PR #7 open, merged=false ✓, main nezmenený ✓.

## 2. Evidence provenance (§ 91(4)) — NAJDENÝ A OPRAVENÝ DEFECT

- Zistenie: `evidenceSourceStatus` bolo klientske pole v `CalculationInput` (persistované v localStorage) — používateľ/tamper mohol nastaviť `document_verified` a dostať 30-dňovú lehotu. Žiadna serverová verifikácia neexistuje (klient-only app).
- Oprava: `sanitizeEvidenceSourceStatus()` na vstupe kalkulácie — z klientskeho vstupu sa `document_verified` vždy degraduje na `user_declared`; examDate null. Serverovo overený proces môže flag nastaviť neskôr.
- Testy: klient-supplied document_verified → null; sanitize mapovanie (4 hodnoty). Mutácia: bez sanitizácie staré testy padali (dôkaz, že gate drží).

## 3. 11 kategórií — behaviorálne overené

Behavior testy: status + applicable rule IDs + missing evidence pre každú kategóriu; review-kategórie nikdy PASS. Všetky 11 OK.

## 4. Testy (skutočne spustené)

- npm run lint exit 0 · CI=true npm run test:ci exit 0 — 110 passed / 0 failed / 0 skipped · npm run build exit 0 (31 prerendered) · npm run verify exit 0 · npm run verify:dist exit 0
- GitHub Actions: 0 runs — netvrdené.

## 5. Bezpečnosť/regresia

- Evidence-state escalation: OPRAVENÉ (sanitize). Authorization: admin claim + Firestore rules nezmenené. Date parsing: isValidDateOnly všade. CSP nezmenené. Diff mimo PR #7 scope: žiadny.

## 6. Zostávajúce blokátory

- Serverová verifikácia dokumentov neexistuje (architektúra) — document_verified zatiaľ nedosiahnuteľné → BLOCKED pre ostrý výpočet § 91(4)
- Právne interpretácie NEEDS_REVIEW (advokát)
- Firebase Console (PR #8) BLOCKED externálne

## 7. Verdikt

**PASS with conditions** — P0 provenance defect odstránený a otestovaný; PR #7 pripravený na nezávislý review; nemergovať bez R-13/R-14.
