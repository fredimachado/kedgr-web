import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ogPage, OG_HEADLINE } from '../scripts/og.ts';
import { SITE } from '../src/lib/site.ts';

const config = readFileSync(new URL('../astro.config.mjs', import.meta.url), 'utf8');
const site = /^\s*site:\s*['"]([^'"]+)['"]/m.exec(config)?.[1];
assert.ok(site, 'Expected the site address in astro.config.mjs');

const input = {
  name: SITE.name,
  tagline: SITE.tagline,
  host: new URL(site).host,
  headline: OG_HEADLINE,
  markSvg: readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8'),
  sansFontUrl: 'data:font/woff2;base64,',
  monoFontUrl: 'data:font/woff2;base64,',
};

test('the social image shows the name, the tagline and the address', () => {
  const page = ogPage(input);
  for (const text of [SITE.name, SITE.tagline, input.host]) {
    assert.ok(page.includes(`>${text}<`), `Expected visible text: ${text}`);
  }
  assert.doesNotMatch(page, /berthy/i);
});

test('the social image uses the favicon as its mark', () => {
  assert.ok(ogPage(input).includes(input.markSvg.trim()), 'Expected the inline favicon.svg');
});

test("the social image has the home page's headline", () => {
  const home = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
  const page = ogPage(input);
  for (const line of OG_HEADLINE) {
    assert.ok(home.includes(line), `Expected the home page to contain: ${line}`);
    assert.ok(page.includes(`>${line}<`), `Expected visible text: ${line}`);
  }
});

test('text is escaped where it enters the page', () => {
  const page = ogPage({ ...input, name: 'A<b>&"' });
  assert.ok(page.includes('>A&lt;b&gt;&amp;&quot;<'), 'Expected the escaped name');
  assert.ok(!page.includes('<b>'), 'Unexpected raw <b> tag');
});
