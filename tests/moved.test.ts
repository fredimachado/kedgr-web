import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const moved = new URL('../moved/', import.meta.url);

test('the moved notice sends visitors to the site', () => {
  const config = readFileSync(new URL('../astro.config.mjs', import.meta.url), 'utf8');
  const site = /^\s*site:\s*['"]([^'"]+)['"]/m.exec(config)?.[1];
  assert.ok(site, 'Expected the site address in astro.config.mjs');

  for (const file of ['index.html', 'install.sh', 'install.ps1']) {
    const notice = readFileSync(new URL(file, moved), 'utf8');
    assert.ok(notice.includes(site), `${file} must point to ${site}`);
    assert.doesNotMatch(notice, /berthy\.pages\.dev/i, `${file} must not point to the old address`);
  }
});

test('the moved bundle has no 404 page', () => {
  assert.ok(
    !existsSync(new URL('404.html', moved)),
    'A top-level 404.html turns off the Pages fallback to the moved notice',
  );
});
