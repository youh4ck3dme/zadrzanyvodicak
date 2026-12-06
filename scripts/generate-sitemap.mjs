import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const siteUrl = 'https://zadrzanyvodicak.vorkei.com';

const urls = [
  { loc: '/', changefreq: 'weekly' },
  { loc: '/kalkulacka', changefreq: 'monthly' },
  { loc: '/alkohol-kalkulacka', changefreq: 'monthly' },
  { loc: '/dokumenty', changefreq: 'monthly' },
  { loc: '/odbornici', changefreq: 'monthly' },
  { loc: '/sluzby', changefreq: 'monthly' },
  { loc: '/druhy-start', changefreq: 'monthly' },
  { loc: '/poradna', changefreq: 'weekly' },
  { loc: '/riesenia', changefreq: 'monthly' },
  { loc: '/moj-pripad', changefreq: 'monthly' },
  { loc: '/poradna/alkohol-za-volantom-pod-1-promile', changefreq: 'monthly' },
  { loc: '/poradna/trestny-cin-289-alkohol-nad-1-promile', changefreq: 'monthly' },
  { loc: '/poradna/nezaplatena-blokova-pokuta-71', changefreq: 'monthly' },
  { loc: '/poradna/vratenie-vodicaku-po-polovici-zakazu', changefreq: 'monthly' },
  { loc: '/poradna/psychotesty-a-odborne-poradenstvo', changefreq: 'monthly' },
  { loc: '/poradna/tri-zavazne-priestupky-za-12-mesiacov', changefreq: 'monthly' },
  { loc: '/poradna/exekucne-zadrzanie-vodicskeho-preukazu', changefreq: 'monthly' },
  { loc: '/poradna/zostatkovy-alkohol-rano-po-oslave', changefreq: 'monthly' },
];

const today = new Date().toISOString().slice(0, 10);

const guidesJsonPath = join(root, 'src', 'assets', 'generated', 'guides.json');
if (existsSync(guidesJsonPath)) {
  for (const g of JSON.parse(readFileSync(guidesJsonPath, 'utf8'))) {
    if (g.slug) {
      urls.push({ loc: `/navody/${g.slug}`, changefreq: 'monthly', lastmod: g.updatedAt || today });
    }
  }
}

urls.push({ loc: '/blog', changefreq: 'weekly', lastmod: today });
try {
  const blogSeed = JSON.parse(
    readFileSync(join(root, 'src', 'assets', 'blog-seed.json'), 'utf8'),
  );
  for (const a of blogSeed.articles ?? []) {
    if (a.slug && a.status === 'published') {
      urls.push({ loc: `/blog/${a.slug}`, changefreq: 'monthly', lastmod: a.updatedAt || today });
    }
  }
} catch {
  // bez seed súboru — blog URL sa pridávajú dynamicky cez server
}

const xml =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls
    .map(
      (u) =>
        `  <url>\n    <loc>${siteUrl}${u.loc}</loc>\n    <lastmod>${u.lastmod || today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n  </url>`,
    )
    .join('\n') +
  '\n</urlset>\n';

writeFileSync(join(root, 'public', 'sitemap.xml'), xml, 'utf8');
console.log(`sitemap.xml regenerated with lastmod=${today} (${urls.length} URLs)`);
