# IMPLEMENTATION_BASELINE.md — Master Completion Program 2026, Phase 0

Dátum: 2026-12-06 · Vetva: `feature/drugs-first-d52920` (base: `origin/main` @ `41c885d`)

## Stav repozitára

- main @ `41c885d` — PR #1–#5 MERGED (security hardening, SEO/vorkei.com, blog engine Phase 1, blueprint Phase 2, výskum+drafty Phase 3)
- PR #6 OPEN (`docs/legal-review-phase3-20261206`) — cudzia práca, vyhýbame sa konfliktom
- Framework: Angular 21 + SSR, Firebase, Vercel; blog engine `/blog`, `/navody`, `/poradna`, admin `/admin` + `/admin/blog`

## Baseline výsledky (skutočne spustené)

| Príkaz | Exit | Výsledok |
|---|---|---|
| `npm run lint` | 0* | *pôvodne exit=1 (nepoužitý `inject` v `src/app/core/blog.ts`) — opravené, potom ✅ |
| `CI=true npm run test:ci` | 0 | **28/28 passed**, 8 spec súborov, 0 failed/skipped |
| `npm run build` | 0 | Initial 1.00 MB (260 kB gzip), **31 prerendered routes** |
| `npm run verify` | 0 | integrity ✅ |
| `npm run verify:dist` | 0 | regression ✅ |

## Známe upozornenia

- Bundle initial 1.00 MB — blízko budgetu (1.1 MB error) — pozor pri ďalších featurách
- BlogService dáta sú in-memory seed; Firestore napojenie čaká
- Žiadne GA/analytics

## Baseline verdict

**Zelený baseline** (po 1-line lint fix). Pripravené na Phase 1 (DRUGS FIRST).
