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
