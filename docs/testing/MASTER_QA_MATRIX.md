# MASTER_QA_MATRIX

| Oblasť | Testy | Výsledok |
|---|---|---|
| Legal engine (11 kategórií, evidence stavy, fail-closed) | legal-engine.spec.ts (10) | PASS 76/76 celkovo (final: striktný date validator, status semantics, timeline urgency, správne Slov-Lex verzie) |
| DRUGS FIRST klasifikácia | drugs-first.spec.ts | PASS |
| Regresia existujúcich dôvodov | drugs-first.spec.ts | PASS |
| Blog / navody / seo-meta / routes | existujúce spec | PASS |
| Lint / build / integrity / dist regression | npm run lint, build, verify, verify:dist | PASS (lokálne, nie CI) |
