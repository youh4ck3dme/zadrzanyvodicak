# ARTICLE_BLUEPRINT — editorial šablóna článkov blogu zadrzanyvodicak.sk

Verzia: 1.0 · Dátum: 2026-12-06 · Jazyk: profesionálna slovenčina · Trh: Slovensko

## 1. Editorial zásady

Každý článok musí:

- byť napísaný v rodnej, profesionálnej slovenčine s korektnou gramatikou a odbornou terminológiou;
- byť užitočný pre človeka, ktorého zadržali vodičský preukaz;
- odpovedať na reálnu otázku čitateľa;
- vyhýbať sa generickému „AI filleru" a keyword stuffingu;
- byť fakticky presný — právne fakty jasne odlíšené od praktických odporúčaní;
- byť zrozumiteľný aj laikovi;
- nikdy neprezentovať všeobecné informácie ako individualizované právne poradenstvo.

## 2. Štandardná štruktúra článku

1. SEO titul (title tag)
2. Meta popis
3. URL slug (`/blog/<slug>`, formát `^[a-z0-9-]+$`)
4. Primárny keyword
5. Sekundárne keywordy
6. Search intent (informational / transactional / navigational)
7. Cieľová skupina
8. Kategória článku
9. Krátky excerpt (zhrnutie)
10. Úvod — problém čitateľa
11. Priama odpoveď na hlavnú otázku (hore, nie na konci)
12. Obsah (TOC)
13. Hlavné sekcie (H2)
14. Podsekcie (H3)
15. Praktické príklady
16. Právny rámec a legislation (Slov-Lex odkazy)
17. Postup krok za krokom
18. Časté chyby
19. FAQ
20. Interné odkazy
21. Autor a editorial review
22. Zdroje a právne referencie
23. Záver
24. CTA (kalkulačka / poradňa / kontakt)

## 3. Právna presnosť (povinné)

Pre každé právne tvrdenie:

- uveď príslušný slovenský zákon a § (overený na Slov-Lex);
- rozlíš, čo hovorí zákon, a čo je praktická interpretácia;
- zaznač dátum právneho overenia;
- neisté interpretácie označ ako „na právne posúdenie".

Zakázané vynášať: vymyslené paragrafy, lehoty, pokuty, procesy, rozhodnutia súdov, právne nároky.

## 4. Kvalitatívne skóre (blokuje publikáciu)

| Kritérium | Váha |
|---|---|
| Zhoda so search intentom | povinné |
| Právna presnosť | **blokuje publikáciu pri chybe** |
| Kvalita zdrojov | vysoká |
| Slovenský jazyk | vysoká |
| Kompletnosť obsahu | vysoká |
| Čitateľnosť | stredná |
| Interné prelinkovanie | stredná |
| Technické SEO | stredná |
| Originalita | vysoká |
| Praktická užitočnosť | vysoká |

## 5. Technická poznámka k implementácii

Blog engine (Phase 1) používa markdown obsah (`BlogArticle.content`) renderovaný cez escapovaný `renderMarkdown`. Štruktúrované bloky (FAQ, CTA, zdroje) sa preto v obsahu označujú konvenciou nadpisov — pozri `ARTICLE_SCHEMA.md`. Zmena na plne štruktúrované JSON bloky je možná, ale nie je nutná pre Phase 1 architektúru.
