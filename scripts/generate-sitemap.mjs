import { writeFileSync } from 'node:fs';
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

const lastmod = new Date().toISOString().slice(0, 10);

const xml =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls
    .map(
      (u) =>
        `  <url>\n    <loc>${siteUrl}${u.loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n  </url>`,
    )
    .join('\n') +
  '\n</urlset>\n';

writeFileSync(join(root, 'public', 'sitemap.xml'), xml, 'utf8');
console.log(`sitemap.xml regenerated with lastmod=${lastmod} (${urls.length} URLs)`);
