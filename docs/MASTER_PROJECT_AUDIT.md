# MASTER_PROJECT_AUDIT (Phase 1.2+3+4)

Base: main @ 41c885d · Branch: feature/drugs-first-d52920 · PR #7 (draft, nemergnuté)
Zmeny: legal-engine.ts (nový), categories.ts, case-state.ts (Phase 1.2 opravy), legal-data.ts (evidence polia), calculator.ts, home.ts (audit zastaraných tvrdení), +11 testov, dokumentácia. PR #6 nedotknutý, main nemenený, žiadny deploy.


## Dodatok 2026-12-06 (P0 final blockers)
- defaultInput.imposedBanMonths 12→0; žiadne „15 dní“ mimo § 71; engine vynucuje NEEDS_LAWYER_REVIEW pri povinnom review; žiadne auto lekárske/psych nároky; 57/57 → finálne 63/63 testov lokálne (precedence + § 71 gate).
