# MASTER_QA_MATRIX

| Oblasť | Testy | Výsledok |
|---|---|---|
| Legal engine (11 kategórií, evidence stavy, fail-closed) | legal-engine.spec.ts (10) | PASS 72/72 celkovo (targeted: § 71 timeline gate, PASS gate, resetToDefault component test, 15-day audit) |
| DRUGS FIRST klasifikácia | drugs-first.spec.ts | PASS |
| Regresia existujúcich dôvodov | drugs-first.spec.ts | PASS |
| Blog / navody / seo-meta / routes | existujúce spec | PASS |
| Lint / build / integrity / dist regression | npm run lint, build, verify, verify:dist | PASS (lokálne, nie CI) |
