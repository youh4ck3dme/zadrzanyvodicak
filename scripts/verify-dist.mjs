import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist', 'app', 'browser');
const CANONICAL = 'https://zadrzanyvodicak.vorkei.com';

let failures = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures++;
};

check('dist existuje (spusti najprv build)', existsSync(dist));

if (existsSync(dist)) {
  const guidesJsonPath = join(root, 'src', 'assets', 'generated', 'guides.json');
  const navodySlugs = existsSync(guidesJsonPath)
    ? JSON.parse(readFileSync(guidesJsonPath, 'utf8')).map((g) => g.slug)
    : [];

  const pages = [
    '/',
    '/kalkulacka',
    '/alkohol-kalkulacka',
    '/dokumenty',
    '/odbornici',
    '/sluzby',
    '/druhy-start',
    '/navody',
    '/blog',
    '/poradna',
    '/riesenia',
    '/moj-pripad',
    ...navodySlugs.map((s) => `/navody/${s}`),
  ];
  for (const p of pages) {
    const file = join(dist, p, 'index.html');
    if (!existsSync(file)) {
      check(`prerender ${p || '/'}`, false, 'chýba index.html');
      continue;
    }
    const html = readFileSync(file, 'utf8');
    const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1] ?? '';
    check(`prerender ${p || '/'}: canonical na vorkei.com`, canonical.startsWith(CANONICAL), canonical);
    check(`prerender ${p || '/'}: žiadny .sk canonical`, !canonical.includes('zadrzanyvodicak.sk'));
    const expected = p === '/' ? `${CANONICAL}/` : `${CANONICAL}${p}`;
    check(`prerender ${p || '/'}: canonical smeruje na vlastnú URL`, canonical === expected, canonical);
  }

  const adminHtml = existsSync(join(dist, 'admin', 'index.html'))
    ? readFileSync(join(dist, 'admin', 'index.html'), 'utf8')
    : '';
  check('admin: noindex, nofollow', adminHtml.includes('noindex'));

  const distSitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
  const locs = [...distSitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  check('dist sitemap: všetky loc na vorkei.com', locs.length > 0 && locs.every((l) => l.startsWith(CANONICAL)), `${locs.length} URL`);

  const distRobots = readFileSync(join(dist, 'robots.txt'), 'utf8');
  check('dist robots.txt: sitemap na vorkei.com', distRobots.includes(`${CANONICAL}/sitemap.xml`));

  const navodyHtml = readFileSync(join(dist, 'navody', 'prvych-15-dni-po-zadzani', 'index.html'), 'utf8');
  check('navod detail: renderované kroky', (navodyHtml.match(/Krok \d/g) || []).length >= 3);
  check('navod detail: HowTo JSON-LD', navodyHtml.includes('"@type":"HowTo"'));
}

if (failures > 0) {
  console.error(`\n${failures} regresný(ých) check(ov) zlyhalo`);
  process.exit(1);
}
console.log('\nVšetky regresné kontroly prešli');
