# AUDIT_REPORT — zadrzanyvodicak.vorkei.com (Phase 0, read-only)

Dátum auditu: 2026-12-05 · Auditovaná vetva: `origin/main` @ `1a01d8a` (PR #1 + PR #2 zmergované)

## 1. Existujúca architektúra

| Oblasť | Zistenie |
|---|---|
| Framework | **Angular 21** (standalone komponenty, signály, OnPush), `@angular/ssr` + Express (`src/server.ts`) |
| Renderovanie | **SSR + prerender** — 21 statických trás cez `app.routes.server.ts` (`getPrerenderParams`), zvyšok SSR na žiadosť |
| Backend / DB | **Firebase** — Firestore (`firestore.rules`, default deny, `admins/{uid}`), Auth (`getAuth`, `isAdmin` claim) |
| Autorizácia | Firebase Auth + custom claim `admin`; `/admin` kontroluje `firebase.isAdmin()` |
| Routing | `src/app/app.routes.ts` — 15 trás: `/`, kalkulacka, dokumenty, odbornici, sluzby, druhy-start, alkohol-kalkulacka, **navody, navody/:slug**, poradna, poradna/:slug, riesenia, moj-pripad, admin, `**` |
| Dizajn | Tailwind utility triedy + tokeny (`#0F1D36`, `#B45309`, `#E5E0D5`, `#FBF9F5`), Material Icons, karty s borderom `#E5E0D5`, serifný editorial nadpis |
| SEO | `src/app/core/seo-meta.ts` (`updatePageMeta`: title, description, canonicalPath, robots, OG, JSON-LD), `public/sitemap.xml` + `scripts/generate-sitemap.mjs` (prebuild, lastmod), `public/robots.txt`, canonical `https://zadrzanyvodicak.vorkei.com`, 301 redirecty vo `vercel.json` |
| Analytics | **žiadna GA/GTM integrácia** nenájdená |
| Deployment | **Vercel** (`vercel.json`: angular, `dist/app/browser`, cleanUrls, security headers) |
| Testy | vitest (`ng test`, 19 unit testov / 6 spec súborov) + `scripts/verify-integrity.mjs` + `scripts/verify-dist.mjs`, pipeline `npm run check` |
| Existujúci „blog“ | čiastočne: `/poradna` + `/poradna/:slug` (8 článkov z TS dát `seo-content.ts`) a `/navody` + `/navody/:slug` (claat pipeline) — **statické dáta v kóde, žiadny CMS, žiadne drafty, žiadna admin správa** |
| Admin | `/admin` existuje (dopyty/objednávky), nie CMS článkov |

## 2. Čo blog znovu použije

- `SeoMeta.updatePageMeta` — priamo pre `/blog` a `/blog/:slug`
- `app.routes.server.ts` + `getPrerenderParams` — vzor pre prerender `/blog/:slug`
- `renderMarkdown` z `navod-detail.ts` (escaped, XSS-safe) — render tela článku
- Firestore + `isAdmin` claim — CMS dáta a autorizácia
- `scripts/generate-sitemap.mjs` — pridať `/blog` + `/blog/<slug>`
- dizajnové karty z `/poradna` / `/navody` — listing
- testovací pipeline (`verify-*`, vitest) — rozšíriť o blog

## 3. Navrhovaná blog architektúra

- **Dáta:** Firestore kolekcie `blog_categories` a `blog_articles` (statusy `draft|review|scheduled|published|archived`, unikátny `slug`, SEO polia: seo_title, seo_description, canonical, og_image, noindex, published_at, updated_at, reading_time, author, category_id). Firestore rules: public read iba `published`, write iba admin.
- **Public:** `/blog` (featured + karty: titul, excerpt, cover, dátum pub/aktualizácie, reading time, kategória, autor; vyhľadávanie, filter kategórií, paginácia) a `/blog/:slug` (TOC, autor, dátumy, reading time, related articles, CTA, breadcrumb, JSON-LD Article + BreadcrumbList, 404 pre nepublikované/neznáme slugy).
- **Admin:** nová sekcia `/admin/blog` (CRUD článkov, draft/preview/publish/unpublish/archive, kategórie, cover upload do Firebase Storage, SEO meta, slug). Prístup iba cez `isAdmin`.
- **SEO infra:** unikátne title/meta/canonical/OG/Twitter per stránka, JSON-LD, dynamický sitemap, robots kompatibilita, korektné 404, semantické H1–H3, alt atribúty.

## 4. Bezpečnosť

- Firestore rules default-deny; blog kolekcie: read public iba published, write iba admin claim; validácia slugov a vstupov server-side (rules + klient)
- XSS: obsah renderovať cez existujúci escapovaný markdown/structured renderer, žiadny raw innerHTML z DB
- Upload cover iba pre admina, validácia typu/veľkosti; žiadne API kľúče v kóde (env)
- Admin operácie nikdy verejne; `/admin` už chránený `noindex`

## 5. SEO poznámky

- Kanonická doména `zadrzanyvodicak.vorkei.com` už zavedená všade; blog bude pod ňou
- Sitemap generovaný v prebuild — rozšíriť o blog URL s lastmod z `updated_at`
- JSON-LD musí odrážať viditeľný obsah; žiadne vymyslené recenzie/dátumy
- Interné prelinkovanie blog ↔ /poradna ↔ /kalkulacka ↔ /moj-pripad

## 6. Riziká

- Firestore rules pre nové kolekcie — testovať emulatorom/unit testami pred produkciou; žiadne deštruktívne migrácie
- Prerender `/blog/:slug` závisí od dát pri build-time — pri Firestore dátach treba buď prerender cez build-time export, alebo SSR fallback (navrh: SSR pre dynamické články, prerender iba listing)
- Veľkosť bundle (budgety 500 kB/1 MB) — blog nesmie prekročiť
- Duplicita s `/poradna` — rozhodnúť, či blog nahradí poradňu alebo beží vedľa nej (cannibalizácia)

## 7. Očakávané zmenené súbory (Phase 1)

- `src/app/app.routes.ts`, `src/app/app.routes.server.ts` — trasy `/blog`, `/blog/:slug`
- `src/app/pages/blog.ts`, `src/app/pages/blog-detail.ts` — public stránky
- `src/app/core/blog.service.ts` — Firestore CRUD + filtre
- `src/app/pages/admin.ts` (alebo nový `admin-blog.ts`) — CMS sekcia
- `firestore.rules` — kolekcie `blog_articles`, `blog_categories`
- `scripts/generate-sitemap.mjs`, `src/server.ts` — sitemap `/blog*`
- `src/app/app.html` — nav odkaz „Blog"
- `scripts/verify-*.mjs`, nové spec súbory — testy
- `docs/PHASE_1_REPORT.md` — výstup Phase 1

## 8. PASS/FAIL Phase 0

**PASS** — architektúra je pripravená na blog (SSR, dynamic routes, Firebase auth/DB, SEO pipeline, testy). Žiadny bloker. Odporúčanie: Firestore-backed CMS + SSR pre `/blog/:slug`, prerender `/blog` listingu.
