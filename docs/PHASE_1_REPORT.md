# PHASE_1_REPORT — Blog engine (zadrzanyvodicak.vorkei.com/blog)

Dátum: 2026-12-06 · Vetva: `vibe/blog-engine-d52920`

## Executive summary

Blog engine je implementovaný a otestovaný: public `/blog` + `/blog/:slug`, admin CMS `/admin/blog`, Firestore pravidlá, SEO infra (canonical, JSON-LD, sitemap), 28/28 unit testov, lint/build/integrity/regression zelené. **Status: PASS**.

## Implementované

- **Public:** `/blog` (featured článok, vyhľadávanie, filter kategórií, paginácia 6/strana, karty s dátumami a reading time) a `/blog/:slug` (breadcrumb, autor, publikované/aktualizované, TOC, escapovaný markdown obsah, related články, CTA, JSON-LD Article+BreadcrumbList, 404 stav pre nepublikované/neznáme slugy)
- **Dáta:** `BlogService` (`src/app/core/blog.ts`) — 8 publikovaných článkov seedu z `LEGAL_GUIDES`, 7 kategórií, statusy draft/review/scheduled/published/archived, CRUD; public vidí iba `published`
- **Admin:** `/admin/blog` — create/edit/delete, status, slug (validácia `^[a-z0-9-]+$`), kategória, SEO popis, noindex; prístup iba cez `isAdmin`
- **SEO:** canonical `https://zadrzanyvodicak.vorkei.com/blog[/slug]`, sitemap rozšírený o `/blog` + 8 článkov (28 URL), dynamický sitemap v `server.ts`, JSON-LD, nav odkaz „Blog"
- **Security:** `firestore.rules` — `blog_categories` public read/admin write, `blog_articles` public read iba `published`, write iba admin so slug/status validáciou; obsah renderovaný cez escapovaný markdown (žiadny raw HTML)
- **Prerender:** `/blog/:slug` cez `getPrerenderParams` (31 trás celkovo)

## Zmenené súbory

`src/app/core/blog.ts`, `blog-seed.ts`, `blog.spec.ts` · `src/app/pages/blog.ts`, `blog-detail.ts`, `blog.spec.ts`, `admin-blog.ts` · `app.routes.ts`, `app.routes.server.ts`, `app.html` · `server.ts` · `scripts/generate-sitemap.mjs`, `verify-dist.mjs` · `firestore.rules` · `angular.json` (budget 550kB/1.1MB) · `src/assets/blog-seed.json` · `docs/AUDIT_REPORT.md`, tento report

## Testy (všetky spustené)

- `npm run lint` ✅ · `npm run test:ci` ✅ **28/28** (nové: BlogService 5, BlogPage 2, BlogDetailPage 2) · `npm run build` ✅ 31 prerender · `npm run verify` ✅ · `npm run verify:dist` ✅ (vrátane `/blog` canonical)

## Známé obmedzenia / riziká

- Blog dáta sú zatiaľ in-memory seed (LEGAL_GUIDES); Firestore kolekcie sú pripravené v rules, napojenie BlogService na Firestore je ďalší krok (zatiaľ lokálne CRUD)
- Admin upload obrázkov do Firebase Storage zatiaľ nie je — coverImage je konštanta
- Cannibalizácia s `/poradna` — rozhodnúť, či poradňu presmerovať na blog

## Ďalší krok

Phase 2 — `docs/blog/ARTICLE_BLUEPRINT.md` + editorial guidelines (po tvojom schválení Phase 1).
