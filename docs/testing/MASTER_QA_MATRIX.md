# MASTER_QA_MATRIX

| Oblasť | Testy | Výsledok |
|---|---|---|
| Legal engine (11 kategórií, evidence stavy, fail-closed) | legal-engine.spec.ts (10) | PASS 81/81 celkovo (register consistency patch: URL matching, § 22 act, no VERIFIED drift, timeline § 70) |
| DRUGS FIRST klasifikácia | drugs-first.spec.ts | PASS |
| Regresia existujúcich dôvodov | drugs-first.spec.ts | PASS |
| Blog / navody / seo-meta / routes | existujúce spec | PASS |
| Lint / build / integrity / dist regression | npm run lint, build, verify, verify:dist | PASS (lokálne, nie CI) |
