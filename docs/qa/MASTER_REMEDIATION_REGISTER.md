# MASTER_REMEDIATION_REGISTER

| ID | Problém | PR/modul | Závažnosť | Stav | Overenie |
|---|---|---|---|---|---|
| R-01 | Default sankcie (12/8/3/2 mesiace) | #7 case-state | P0 | VERIFIED (odstránené, testy) | remediation.spec.ts |
| R-02 | Univerzálna 15-dňová lehota | #7 case-state/home | P0 | VERIFIED (gate, null) | testy + audit |
| R-03 | Alkoholový prah 1‰/0,48 ako trestný | #7 case-state/home | P0 | VERIFIED (odstránené) | testy |
| R-04 | Odmietnutie = automatický trestný čin | #7 | P0 | VERIFIED (§ 22(1)(a) priestupok) | legal-engine.spec |
| R-05 | Auto psych/lekárske nároky | #7 | P0 | VERIFIED (iba document_verified order) | nové testy 108/108 |
| R-06 | § 71 bez evidence gate | #7 | P0 | VERIFIED (predikát, UI, timeline) | testy |
| R-07 | Odvodený return-date z dátumu zadržania | #7 | P0 | VERIFIED (null bez faktov) | P0 return-date testy |
| R-08 | § 91(4) user-declared ako overené | #7 | P0 | VERIFIED (document_verified required) | 3 nové testy |
| R-09 | Kategórie kolabujú do serious_offense | #7 | P1 | VERIFIED (behavior testy 11 kat.) | remediation.spec |
| R-10 | Register/engine URL drift | #7 | P1 | VERIFIED (validator v npm run verify) | verify-legal-register.mjs |
| R-11 | unauthorized-domain redirect fallback | #8 | P1 | VERIFIED (žiadny fallback, sprievodca) | firebase-auth-flow.spec |
| R-12 | §70(4) vs §70(7) zamieňané | #6 | P1 | VERIFIED (rozdelené, výnimky presné) | docs, draft status |
| R-13 | Právny výklad článkov | #6 | P0-legal | NEEDS_REVIEW (advokát = publikačná brána) | — |
| R-14 | Firebase Console authorized domains | #8 | P1-externé | BLOCKED (externá konfigurácia) | — |
| R-15 | GitHub Actions CI | all | P2 | BLOCKED (žiadne workflow runs) | — |

## Dodatok 2026-12-07 — 3. kolo auditu (opravný prompt „50 % problémov“)
| ID | Problém | PR | Závažnosť | Stav | Dôkaz |
|---|---|---|---|---|---|
| R-16 | Generovaný návod prvych-15-dni: § 70 ods. 4 citované ako lehota na rozhodnutie (má byť ods. 7) + „nad 1 ‰ = § 289 trestný čin“ ako univerzálny prah | #7 | P0 | **VERIFIED (opravené)** — sample + regenerované generated-guides/assets; content-integrity.spec.ts | fetch-guides.mjs exit 0, testy |
| R-17 | home.ts stat karta „15 dní (§ 70)“ miešala ods. 4 a ods. 7 | #7 | P0 | **VERIFIED (opravené)** — kvalifikovaný text ods. 7 vs ods. 4 | home.ts diff |
| R-18 | calculator.ts rýchla voľba „0,48 mg/l (1,00 ‰)“ červená ako implikovaný trestný prah | #7 | P1 | **VERIFIED (opravené)** — neutrálna voľba iba hodnoty | calculator.ts diff |
| R-19 | alcohol-calculator.ts KPI „Nad trestnoprávnou hranicou (§ 289 TZ)“ pri ≥ 1,0 ‰ | #7 | P0 | **VERIFIED (opravené)** — informatívny odhad + disclaimer, bez právnej kvalifikácie z čísla | alcohol-calculator.ts diff |
| R-20 | Prevention quiz q1 tvrdil 0,48 mg/l = prah § 289 TZ | #7 | P0 | **VERIFIED (opravené)** — správna odpoveď = individuálne posúdenie orgánom | legal-data.ts + content-integrity.spec.ts |
| R-21 | seo-content.ts: „pod 0,48 mg/l“, „nad 1 promile § 289“, „15 dní podľa § 70 ods. 4“ | **PR #6 — hranica vlastníctva** | P0-legal | NEEDS_REVIEW — **nedotknuté**, vlastník PR #6 | audit |

**Výsledok 3. kola: 5/5 opraviteľných nálezov (100 %) FIXED+VERIFIED; 1 nález odovzdaný vlastníkovi PR #6; externé BLOCKED/NEEDS_REVIEW zostávajú.**
