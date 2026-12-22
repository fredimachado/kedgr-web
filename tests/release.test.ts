import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SITE } from '../src/lib/site.ts';

test('the site shows the release recorded by the docs sync', () => {
  const source = JSON.parse(
    readFileSync(new URL('../src/content/kedgr/source.json', import.meta.url), 'utf8'),
  );
  assert.equal(SITE.release, source.release);
  assert.match(SITE.release, /^v\d+\.\d+\.\d+$/);
});
