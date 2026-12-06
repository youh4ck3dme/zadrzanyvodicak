# ARTICLE_SCHEMA — znovupoužiteľná schéma článku (blog engine Phase 1)

Blog používa `BlogArticle` (`src/app/core/blog.ts`) s markdown obsahom. Schéma mapuje polia + konvencie obsahu:

## Metadata (polia BlogArticle)

| Pole | Popis |
|---|---|
| slug | URL, `^[a-z0-9-]+$`, unikátny |
| title / seoTitle | titul článku / title tag |
| excerpt / seoDescription | zhrnutie / meta popis |
| content | markdown tela (H2 = sekcie TOC) |
| coverImage / ogImage | cover + OG obrázok |
| author | autor alebo redakcia |
| categoryId | jedna z `BLOG_CATEGORIES` |
| status | draft / review / scheduled / published / archived |
| publishedAt / updatedAt | YYYY-MM-DD |
| readingTimeMinutes | odhad (slová/200) |
| noindex | true pre robota |

## Konvencie markdown obsahu

```
## Sekcia H2 (z nej vzniká TOC)

## Časté otázky (FAQ)   ← sekcia FAQ

## Zdroje a právne referencie  ← povinné pri právnych témach

> Poznámka: informatívny charakter, nie právne poradenstvo.  ← povinný disclaimer
```

## Prázdny príklad článku

Pozri `docs/blog/examples/example-article.md`.
