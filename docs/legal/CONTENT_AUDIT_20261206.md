# CONTENT_AUDIT_20261206 — zastarané právne tvrdenia

## Opravené v tejto vetve
- home.ts: odstránená „trestnoprávna hranica 0,48 mg/l (1,00 ‰)“ ako absolútna; quick-start štítky bez prahu; Widmark popis bez hranice
- case-state.ts: žiadne default sankcie, žiadna univerzálna 15-dňová lehota, žiadny alkoholový prah

## Opravené dodatočne (táto vetva)
- case-state.ts: default imposedBanMonths 12 → 0; odstránené „do 15 dní“ tvrdenia mimo § 71; žiadne auto lekárske/psych povinnosti

## Zostáva (hranica vlastníctva PR #6 — právny review poradne)
- src/app/core/seo-content.ts: výskyty „pod 0,48 mg/l“, „nad 1 promile § 289“, „15 dní podľa § 70 ods. 4“ v článkoch poradne — čaká na právnika, aby sa nerozchádzalo s PR #6

## Targeted audit 2026-12-06 (2. kolo)
- legal-data.ts šablóny dokumentov: 15-dňové tvrdenia zmäkčené na „zákonná lehota podľa predpisu od doručenia“
- § 71 zostáva iba tam, kde je režim preukázaný (isBlockFineRegimeEstablished)
- § 70 vs § 71 nerozdeľované

## Dodatok 2026-12-07 — opravné kolo (R-16…R-21)
- OPRAVENÉ na vetve PR #7: scripts/samples/prvych-15-dni-po-zadzani.md (+ regenerované generated-guides.ts a assets), home.ts stat karta, calculator.ts rýchle voľby, alcohol-calculator.ts KPI + disclaimer, prevention quiz q1 (legal-data.ts). Regresná ochrana: content-integrity.spec.ts.
- NEDOTKNUTÉ (hranica PR #6): src/app/core/seo-content.ts — obsahuje „pod 0,48 mg/l“, „nad 1 promile § 289“, „15 dní podľa § 70 ods. 4“ v článkoch poradne; rieši vlastník PR #6 / právnik.
