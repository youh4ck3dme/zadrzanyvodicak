# Kanonická doména a Google Search Console

Kanonická (jediná) doména projektu je **https://zadrzanyvodicak.sk** — všetky canonical odkazy, `og:url`, `robots.txt` a `sitemap.xml` na ňu smerujú.

- `zadrzanyvodicak.vorkei.com` a `www.zadrzanyvodicak.sk` sa cez `vercel.json` (`redirects`, `permanent: true`) 301-presmerujú na `https://zadrzanyvodicak.sk`.
- **Google Search Console property musí byť overená na tej istej doméne, ktorá je v canonical** — teda na `https://zadrzanyvodicak.sk`. Ak GSC beží na `vorkei.com`, vytvor/over property pre `zadrzanyvodicak.sk` a sitemap submitni tam.
