import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const viewport = html.match(/<meta\s+name=["']viewport["']\s+content=["']([^"']+)["']/i)?.[1];

assert.ok(viewport, 'Viewport meta tag must exist');
assert.match(viewport, /(?:^|,)\s*width=device-width(?:\s*,|$)/, 'Viewport must use device width');
assert.match(viewport, /(?:^|,)\s*initial-scale=1(?:\s*,|$)/, 'Initial viewport scale must be 1');
assert.doesNotMatch(viewport, /user-scalable\s*=\s*no|maximum-scale\s*=\s*[0-9.]+/i,
  'Do not impose restrictive viewport scaling limits that impair accessibility');

const htmlRule = css.match(/\bhtml\s*\{([^}]*)\}/s)?.[1];
assert.ok(htmlRule, 'Global html CSS rule must exist');
assert.match(htmlRule, /touch-action\s*:\s*pan-x\s+pan-y\s*;/,
  'Root viewport must allow panning while opting out of pinch/double-tap zoom where supported');

console.log('Zoom-lock configuration: PASS');
console.log('Viewport: device-width, initial-scale=1; no user-scalable=no / maximum-scale restriction');
console.log('Root touch-action: pan-x pan-y');
