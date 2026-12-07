import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadDocs } from '../src/lib/docs-source.ts';

test('the renamed docs have permanent redirects to existing pages', async () => {
  const rules = readFileSync(new URL('../public/_redirects', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => line.split(/\s+/));

  for (const oldUrl of ['/docs/what-berthy-is/', '/docs/files-berthy-leaves-on-the-server/']) {
    assert.ok(
      rules.some(([source, , status]) => source === oldUrl && status === '301'),
      `Missing 301 redirect for ${oldUrl}`,
    );
  }

  const { pages } = await loadDocs();
  const urls = new Set(pages.map((page) => page.url));
  for (const [source, destination] of rules) {
    assert.ok(
      urls.has(destination),
      `Redirect from ${source} points to missing page ${destination}`,
    );
  }
});
