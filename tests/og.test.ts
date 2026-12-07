import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { escapeHtml, ogPage, OG_HEADLINE, siteOgPage } from '../scripts/og.ts';
import { SITE } from '../src/lib/site.ts';

test('the social image shows the name, the tagline and the address', () => {
  const page = siteOgPage();
  for (const text of [SITE.name, SITE.tagline, 'kedgr.pages.dev']) {
    assert.ok(page.includes(`>${escapeHtml(text)}<`), `Expected visible text: ${text}`);
  }
  assert.doesNotMatch(page, /berthy/i);
});

test('the social image uses the favicon as its mark', () => {
  const mark = readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8').trim();
  assert.ok(siteOgPage().includes(mark), 'Expected the inline favicon.svg');
});

test("the social image has the home page's headline", () => {
  const home = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
  const heading =
    /<h1(?:\s[^>]*)?>([^<]+)<br\s*\/>\s*<span(?:\s[^>]*)?>([^<]+)<\/span>\s*<\/h1>/.exec(home);
  assert.ok(heading, 'Expected the home page <h1> to contain text, <br />, and a text <span>');
  const lines = [heading[1].trim(), heading[2].trim()];
  assert.deepEqual(OG_HEADLINE, lines, 'Expected OG_HEADLINE to match the home page <h1> in order');

  const page = siteOgPage();
  for (const line of lines) {
    assert.ok(page.includes(`>${escapeHtml(line)}<`), `Expected visible text: ${line}`);
  }
});

test('text is escaped where it enters the page', () => {
  const page = ogPage({
    name: 'A<b>&"',
    tagline: 'Tagline',
    host: 'example.com',
    headline: ['First line', 'Second line'],
    markSvg: '<svg></svg>',
    sansFontUrl: 'data:font/woff2;base64,',
    monoFontUrl: 'data:font/woff2;base64,',
  });
  assert.ok(page.includes('>A&lt;b&gt;&amp;&quot;<'), 'Expected the escaped name');
  assert.ok(!page.includes('<b>'), 'Unexpected raw <b> tag');
});
