# LEGAL_SOURCE_REGISTER — zdroje právnych pravidiel

Všetky pravidlá v `src/app/core/legal-engine.ts` (LEGAL_RULES) používajú oficiálne zdroje:

| Pravidlo | Sekcia | Zdroj | Verzia platná od | Review |
|---|---|---|---|---|
| ZR-70-1-ZADRZANIE | § 70 ods. 1 z. 8/2009 Z. z. | slov-lex.sk/ezbierky/pravne-predpisy/SK/ZZ/2009/8/ (časová verzia k 01.12.2026) | 2009-02-01 | NEEDS_REVIEW — znenie overené, výklad nie |
| ZR-70-7-ROZHODNUTIE-15DNI | § 70 ods. 7 z. 8/2009 Z. z. | https://static.slov-lex.sk/static/SK/ZZ/2009/8/20261201.print.html | 2009-02-01 | NEEDS_REVIEW (aplikovateľnosť lehoty podľa prípadu) |
| ZR-71-BLOKOVA-POKUTA | § 71 ods. 1–2 z. 8/2009 Z. z. | https://static.slov-lex.sk/static/SK/ZZ/2009/8/20261201.print.html | 2009-02-01 | NEEDS_REVIEW — aplikovateľnosť iba pre blokové pokuty, výklad čaká |
| ZR-22-1E-ALKOHOL | § 22 ods. 1 písm. e) z. 372/1990 Zb. | https://static.slov-lex.sk/static/SK/ZZ/1990/372/20260901.print.html (časová verzia k 01.12.2026) | 1990-10-01 | NEEDS_REVIEW — znenie overené, výklad nie |
| ZR-22-1A-ODMIETNUTIE | § 22 ods. 1 písm. a) z. 372/1990 Zb. | https://static.slov-lex.sk/static/SK/ZZ/2009/8/20261201.print.html | 1990-10-01 | NEEDS_REVIEW — sankcia 300–1 300 €/1–5 r. podľa znenia, výklad čaká |
| ZR-289-TZ | § 289 TZ z. 300/2005 Z. z. | https://static.slov-lex.sk/static/SK/ZZ/2005/300/20260818.print.html (časová verzia k 01.12.2026) | 2006-01-01 | NEEDS_REVIEW — znaky trestného činu individuálne |
| ZR-91-4-PSYCHIATER | § 91 ods. 4 z. 8/2009 Z. z. | z. 8/2009 | 2009-02-01 | NEEDS_REVIEW |
| ZR-92-3B-OPAKOVANIE | § 92 ods. 3 písm. b) z. 8/2009 Z. z. | z. 8/2009 | 2009-02-01 | NEEDS_REVIEW |
| ZR-92-8B-NAVRAT | § 92 ods. 8 písm. b) z. 8/2009 Z. z. | z. 8/2009 | 2009-02-01 | NEEDS_REVIEW |

Aktualizácia 2026-12-06: zdroje sú overené voči Slov-Lex časovej verzii platnej k 01.12.2026; historické „effective from" sú iba minimálne dátumy — pre konkrétny prípad sa použije verzia platná v rozhodnom čase. Interpretácie, ktoré neboli právne potvrdené, sú NEEDS_REVIEW. VERIFIED = overená existencia znenia, nie právny výklad.

## Stav k 2026-12-06 (finálna akceptácia)
Všetky pravidlá: zdroj = Slov-Lex časová verzia platná k 01.12.2026; VERIFIED sa už nepoužíva pre výklad — iba znenie. § 70(7), § 91(4), § 92(3)(b), § 92(8)(b) zostávajú NEEDS_REVIEW.

## Poznámka k časovým verziám (P0-5)
Časové verzie overené k 01.12.2026: zákon 8/2009 Z. z. → .../2009/8/20261201.print.html; zákon 372/1990 Zb. → .../1990/372/20260901.print.html; TZ 300/2005 Z. z. → .../2005/300/20260818.print.html. Efektívne intervaly podľa histórie Slov-Lex; kontrolované 2026-12-06. TEXT_VERIFIED = znenie lokalizované v oficiálnej časovej verzii; INTERPRETATION_REVIEWED = výklad po právnom review; všetky výklady sú NEEDS_REVIEW. Žiadne pravidlo nemá status VERIFIED pre výklad — iba lokalizáciu znenia.

## Status semantics (P0-3)
TEXT_VERIFIED = znenie lokalizované v oficiálnej časovej verzii · INTERPRETATION_REVIEWED = výklad po kvalifikovanom právnom review (zatiaľ žiadny) · NEEDS_REVIEW = výklad čaká na právnika · SOURCE_UNVERIFIED = zdroj neoverený. Žiadne pravidlo nemá INTERPRETATION_REVIEWED.
