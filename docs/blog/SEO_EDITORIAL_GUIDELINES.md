# SEO_EDITORIAL_GUIDELINES — pravidlá SEO editoriálu (Slovensko, 2026)

## 1. Výskum kľúčových slov

- Zdroj dopytu: reálne slovenské vyhľadávania (Google Search Console, AnswerThePublic, konkurencia), nie odhady.
- Označ každý údaj, či je overený alebo odhad — nikdy nevymýšľaj volume ani difficulty.
- Rozliš informational vs. transactional intent; jeden článok = jeden primárny intent.

## 2. Umiestnenie keywordov

- Primárny keyword: SEO titul, prvý odsek, jedna H2, slug, meta popis.
- Sekundárne: prirodzene v podnadpisoch a texte.
- Žiadne pevné % hustoty — optimalizuj pre search intent a kvalitu informácie.

## 3. Meta dáta

- Title: 50–60 znakov, primárny keyword vpredu, značka na konci (`— zadrzanyvodicak.sk`).
- Meta description: 140–160 znakov, výzva k akcii, žiadne clickbait.
- Canonical: vždy `https://zadrzanyvodicak.vorkei.com/blog/<slug>`.
- Slug: malé písmená, pomlčky, bez diakritiky, bez stop slov.

## 4. Štruktúra nadpisov

- Jeden H1 (titul článku), logická hierarchia H2 → H3, žiadne preskakovanie úrovní.
- TOC generované z H2.

## 5. Interné prelinkovanie

- Každý článok linkuje na 2–3 relevantné interné stránky (kalkulačka, poradňa, moj-pripad, iný článok z klastra).
- Žiadne náhodné linky len kvôli počtu.
- Blog listing prelinkuje všetky publikované články.

## 6. Obrázky

- Alt atribút opisný, slovensky, s keywordom len ak sedí.
- Cover image povinný, optimalizovaný (WebP/AVIF ak dostupné), lazy loading mimo viewport.

## 7. Structured data

- Article + BreadcrumbList JSON-LD musia odpovedať viditeľnému obsahu (žiadne vymyslené hodnotenia, recenzie, dátumy).
- Žiadny aggregateRating — web nemá recenzie.

## 8. Freshness a anti-cannibalizácia

- `updatedAt` aktualizovať iba pri podstatnej zmene obsahu; sitemap `lastmod` sa berie z neho.
- Každý článok musí mať odlišný primárny intent — inak merge alebo rozlíš.
- Po právnej zmene (novela zákona) aktualizovať dotknuté články do 30 dní.
