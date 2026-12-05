# Kanonická doména a Google Search Console

Kanonická (jediná) doména projektu je **https://zadrzanyvodicak.vorkei.com** — všetky canonical odkazy, `og:url`, `robots.txt` a `sitemap.xml` na ňu smerujú.

- `zadrzanyvodicak.sk`, `www.zadrzanyvodicak.sk` a `www.zadrzanyvodicak.vorkei.com` sa cez `vercel.json` (`redirects`, `permanent: true`) 301-presmerujú na `https://zadrzanyvodicak.vorkei.com`.
- **Google Search Console property musí byť overená na tej istej doméne, ktorá je v canonical** — teda na `https://zadrzanyvodicak.vorkei.com`. Sitemap submitni práve tam.
