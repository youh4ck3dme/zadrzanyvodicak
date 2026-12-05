import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outAssetsDir = join(root, 'src', 'assets', 'generated');
const outTsFile = join(root, 'src', 'app', 'core', 'generated-guides.ts');
const configFile = join(root, 'scripts', 'claat-docs.json');

function parseFrontMatter(raw) {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) {
    return { meta: {}, body: raw.trim() };
  }
  const meta = {};
  for (const line of match[1].split('\n')) {
    const kv = line.match(/^(\w+):\s*"?(.*?)"?\s*$/);
    if (kv) meta[kv[1]] = kv[2];
  }
  return { meta, body: match[2].trim() };
}

function toEntry(meta, body) {
  return {
    slug: meta.slug,
    title: meta.title,
    description: meta.description,
    category: meta.category,
    categoryLabel: meta.categoryLabel,
    updatedAt: meta.updatedAt,
    readTimeMinutes: Number(meta.readTimeMinutes || 5),
    body,
  };
}

function fetchLocalFiles(paths) {
  const entries = [];
  for (const rel of paths) {
    const abs = join(root, rel);
    if (!existsSync(abs)) {
      console.warn(`[fetch-guides] skip missing file: ${rel}`);
      continue;
    }
    const { meta, body } = parseFrontMatter(readFileSync(abs, 'utf8'));
    if (!meta.slug || !meta.title) {
      console.warn(`[fetch-guides] skip ${rel}: missing slug/title in front-matter`);
      continue;
    }
    writeFileSync(join(outAssetsDir, `${meta.slug}.md`), body, 'utf8');
    entries.push(toEntry(meta, body));
  }
  return entries;
}

function fetchDocIds(docIds) {
  const entries = [];
  for (const id of docIds) {
    try {
      const md = execFileSync('claat', ['export', id, '-o', 'md'], {
        encoding: 'utf8',
        timeout: 60000,
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      const { meta, body } = parseFrontMatter(md);
      const slug = meta.slug || `doc-${id.slice(0, 8)}`;
      writeFileSync(join(outAssetsDir, `${slug}.md`), body, 'utf8');
      entries.push(toEntry({ ...meta, slug }, body));
      console.log(`[fetch-guides] exported doc ${id} -> ${slug}`);
    } catch (err) {
      console.warn(`[fetch-guides] claat export failed for ${id}, skipping: ${err.message}`);
    }
  }
  return entries;
}

function main() {
  mkdirSync(outAssetsDir, { recursive: true });
  let config = { docIds: [], localFiles: [] };
  if (existsSync(configFile)) {
    config = JSON.parse(readFileSync(configFile, 'utf8'));
  }
  const envIds = (process.env.CLAAT_DOC_IDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const docIds = [...(config.docIds || []), ...envIds];

  const entries = [...fetchLocalFiles(config.localFiles || []), ...fetchDocIds(docIds)];

  writeFileSync(
    join(outAssetsDir, 'guides.json'),
    JSON.stringify(
      entries.map(({ body, ...meta }) => meta),
      null,
      2,
    ),
    'utf8',
  );

  const ts = `export interface GeneratedGuide {
  slug: string;
  title: string;
  description: string;
  category: string;
  categoryLabel: string;
  updatedAt: string;
  readTimeMinutes: number;
  body: string;
}

export const GENERATED_GUIDES: GeneratedGuide[] = ${JSON.stringify(entries, null, 2)};
`;
  writeFileSync(outTsFile, ts, 'utf8');
  console.log(`[fetch-guides] generated ${entries.length} guide(s) -> ${outTsFile}`);
}

try {
  main();
} catch (err) {
  console.warn(`[fetch-guides] fail-soft: ${err.message}`);
}
