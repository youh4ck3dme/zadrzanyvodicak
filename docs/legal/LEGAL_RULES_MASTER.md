# LEGAL_RULES_MASTER — hlavný prehľad právnych pravidiel

Implementované v `src/app/core/legal-engine.ts` (centrálny register LEGAL_RULES — žiadne duplicity v UI).

## Kľúčové zásady (fail-closed)

1. Fyzické zadržanie preukazu ≠ odobratie vodičského oprávnenia ≠ zákaz činnosti.
2. Pozitívny skríningový test nie je konečný laboratórny nález; prítomnosť látky ≠ preukázané ovplyvnenie.
3. Odmietnutie vyšetrenia = priestupok § 22 ods. 1 písm. a) z. 372/1990 Zb. (pokuta 300–1 300 €, zákaz 1–5 r.); § 289 TZ iba pri vlastných znakoch.
4. Žiadna univerzálna hranica 1 ‰ / 0,48 mg/l ako automatický trestný threshold.
5. Žiadne automatické psych/lekárske povinnosti bez zákonného spúšťača (napr. § 91 ods. 4 po doručení rozhodnutia, 30 dní).
6. Polovica zákazu iba pri právoplatnom rozhodnutí s platným začiatkom sankcie — nikdy z dátumu zadržania.
7. § 71 = iba bloková pokuta nezaplatená na mieste (15 dní na úhradu). § 70 ods. 7 lehota nie je univerzálna.

## Statusy výstupu

`PASS` · `NEEDS_MORE_INFORMATION` · `NEEDS_LAWYER_REVIEW` · `NOT_APPLICABLE`
