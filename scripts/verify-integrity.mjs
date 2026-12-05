import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const CANONICAL = 'https://zadrzanyvodicak.vorkei.com';

let failures = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures++;
};

const read = (rel) => readFileSync(join(root, rel), 'utf8');

// 1) JSON súbory sú validné
const pkg = JSON.parse(read('package.json'));
const vercel = JSON.parse(read('vercel.json'));
check('package.json validný', !!pkg.name);
check('vercel.json validný', !!vercel.framework);

// 2) Redirecty smerujú na kanonickú doménu
const redirects = vercel.redirects || [];
const toVorkei = redirects.filter(
  (r) => r.permanent === true && String(r.destination).startsWith(CANONICAL),
);
check('vercel.json: ≥3 permanentné 301 redirecty na vorkei.com', toVorkei.length >= 3, `${toVorkei.length} nájdených`);
check(
  'vercel.json: žiadny redirect nesmie smerovať na .sk ako cieľ',
  redirects.every((r) => !String(r.destination).includes('zadrzanyvodicak.sk')),
);

// 3) robots.txt
const robots = read('public/robots.txt');
check('robots.txt: Sitemap na vorkei.com', robots.includes(`Sitemap: ${CANONICAL}/sitemap.xml`));
check('robots.txt: Disallow /admin', /Disallow:\s*\/admin/.test(robots));

// 4) sitemap.xml — URL, lastmod, navody
const sitemap = read('public/sitemap.xml');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const lastmods = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
check('sitemap: všetky loc sú na vorkei.com', locs.length > 0 && locs.every((l) => l.startsWith(CANONICAL)), `${locs.length} URL`);
check('sitemap: každá URL má lastmod vo formáte YYYY-MM-DD', lastmods.length === locs.length && lastmods.every((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)));

const guidesJsonPath = join(root, 'src', 'assets', 'generated', 'guides.json');
const navodySlugs = existsSync(guidesJsonPath) ? JSON.parse(readFileSync(guidesJsonPath, 'utf8')).map((g) => g.slug) : [];
check(
  'sitemap: obsahuje všetky /navody/<slug> z guides.json',
  navodySlugs.every((s) => locs.includes(`${CANONICAL}/navody/${s}`)),
  navodySlugs.join(', ') || 'žiadne',
);

// 5) generated-guides.ts konzistencia s guides.json
const genTs = read('src/app/core/generated-guides.ts');
const tsSlugs = [...genTs.matchAll(/"slug":\s*"([^"]+)"/g)].map((m) => m[1]);
check(
  'generated-guides.ts: slugy súhlasia s guides.json a sú unikátne',
  tsSlugs.length === navodySlugs.length &&
    new Set(tsSlugs).size === tsSlugs.length &&
    navodySlugs.every((s) => tsSlugs.includes(s)),
);

// 6) index.html — žiadne technické .sk URL
const indexHtml = read('src/index.html');
check('index.html: canonical na vorkei.com', indexHtml.includes(`rel="canonical" href="${CANONICAL}/"`));
check('index.html: žiadne canonical/og:url na .sk', !/(canonical|og:url)[^>]*zadrzanyvodicak\.sk/.test(indexHtml));

// 7) seo-meta defaultná doména
const seoMeta = read('src/app/core/seo-meta.ts');
check('seo-meta.ts: DEFAULT_SITE_URL je vorkei.com', seoMeta.includes(`'${CANONICAL}'`));

if (failures > 0) {
  console.error(`\n${failures} integrity check(ov) zlyhalo`);
  process.exit(1);
}
console.log('\nVšetky integrity kontroly prešli');
