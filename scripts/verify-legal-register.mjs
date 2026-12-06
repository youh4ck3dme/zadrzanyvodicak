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
for (const m of engine.matchAll(/id:\s*'([^']+)',[\s\S]*?source:\s*'([^']+)'/g)) {
  engineRules.set(m[1], m[2]);
}

// register: riadky tabuľky | ID | § | URL | ...
const registerRules = new Map();
for (const line of register.split('\n')) {
  const m = line.match(/^\|\s*(ZR-[A-Z0-9-]+)\s*\|[^|]*\|\s*(https:\/\/\S+?)\s*\|/);
  if (m) registerRules.set(m[1], m[2]);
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
