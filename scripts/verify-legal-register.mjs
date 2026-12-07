import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const register = readFileSync(join(root, 'docs', 'legal', 'LEGAL_SOURCE_REGISTER.md'), 'utf8');
const engine = readFileSync(join(root, 'src', 'app', 'core', 'legal-engine.ts'), 'utf8');

let failures = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures++;
};

// engine: id + source z LEGAL_RULES blokov
const engineRules = new Map();
const seenIds = new Set();
for (const m of engine.matchAll(/\{[\s\S]*?id:\s*'([^']+)'[\s\S]*?\}/g)) {
  const body = m[0];
  const id = m[1];
  if (seenIds.has(id)) { check(`duplicate engine ID ${id}`, false); }
  seenIds.add(id);
  const src = body.match(/source:\s*'([^']+)'/);
  engineRules.set(id, src ? src[1] : '');
  if (!src) check(`pravidlo ${id}: chýba source`, false);
}

// register: riadky tabuľky | ID | § | URL | ...
const registerRules = new Map();
const seenRegIds = new Set();
for (const line of register.split('\n')) {
  if (!line.startsWith('| ZR-')) continue;
  const m = line.match(/^\|\s*(ZR-[A-Z0-9-]+)\s*\|([^|]*)\|\s*(\S+?)\s*\|/);
  if (!m) { check(`malformed register row: ${line.slice(0, 40)}…`, false); continue; }
  if (seenRegIds.has(m[1])) check(`duplicate register ID ${m[1]}`, false);
  seenRegIds.add(m[1]);
  registerRules.set(m[1], m[3]);
}
for (const [, url] of registerRules) {
  check(`register URL validná: ${url.slice(0, 60)}…`, /^https:\/\/static\.slov-lex\.sk\/static\/SK\/ZZ\/\d{4}\/\d+\/\d{8}\.print\.html$/.test(url));
}

check('engine má pravidlá', engineRules.size >= 9, `${engineRules.size}`);
check('register má pravidlá', registerRules.size >= 9, `${registerRules.size}`);

const allIds = new Set([...engineRules.keys(), ...registerRules.keys()]);
for (const id of allIds) {
  const inEngine = engineRules.has(id);
  const inRegister = registerRules.has(id);
  check(`pravidlo ${id}: v engine aj register`, inEngine && inRegister);
  if (inEngine && inRegister) {
    check(`pravidlo ${id}: URL zhoda`, engineRules.get(id) === registerRules.get(id),
      `${engineRules.get(id)} vs ${registerRules.get(id)}`);
  }
}
for (const [, url] of engineRules) {
  check(`URL kompletná: ${url}`, /^https:\/\/static\.slov-lex\.sk\/static\/SK\/ZZ\/\d{4}\/\d+\/\d{8}\.print\.html$/.test(url));
}
check('§ 22(1)(a) → zákon 372/1990', (engineRules.get('ZR-22-1A-ODMIETNUTIE') ?? '').includes('/1990/372/'));
check('register bez generických zdrojov', !/\|\s*z\.\s*8\/2009\s*\|/.test(register));
check('register bez zastaranej VERIFIED sémantiky', !/(^|[^A-Z_])VERIFIED =/.test(register));

if (failures > 0) {
  console.error(`\n${failures} register-validator check(ov) zlyhalo`);
  process.exit(1);
}
console.log('\nRegister ↔ engine konzistencia OK');
