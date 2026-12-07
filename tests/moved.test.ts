import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const moved = new URL('../moved/', import.meta.url);

function readSite() {
  const config = readFileSync(new URL('../astro.config.mjs', import.meta.url), 'utf8');
  const site = /^\s*site:\s*['"]([^'"]+)['"]/m.exec(config)?.[1];
  assert.ok(site, 'Expected the site address in astro.config.mjs');
  return site;
}

test('the moved notice sends visitors to the site', () => {
  const site = readSite();
  for (const file of ['index.html', 'install.sh', 'install.ps1']) {
    const notice = readFileSync(new URL(file, moved), 'utf8');
    assert.ok(notice.includes(site), `${file} must point to ${site}`);
    assert.doesNotMatch(notice, /berthy\.pages\.dev/i, `${file} must not point to the old address`);
  }
});

test("the moved notice keeps the visitor's address", () => {
  const site = readSite();
  const html = readFileSync(new URL('index.html', moved), 'utf8');
  const script = /<script>([\s\S]*?)<\/script>/.exec(html)?.[1];
  const staticLink = /<a id="go"[^>]* href="([^"]+)">([^<]+)<\/a>/.exec(html);
  assert.ok(script, 'Expected the inline script');
  assert.ok(staticLink, 'Expected the static link');

  const homeText = 'Go to kedgr.pages.dev';
  const cases = [
    {
      location: { pathname: '/', search: '', hash: '' },
      expected: { href: `${site}/`, textContent: homeText },
    },
    {
      location: { pathname: '/', search: '', hash: '#quick-start' },
      expected: { href: `${site}/#quick-start`, textContent: homeText },
    },
    {
      location: { pathname: '/', search: '?x=1', hash: '' },
      expected: { href: `${site}/?x=1`, textContent: homeText },
    },
    {
      location: { pathname: '/docs/commands/', search: '?x=1', hash: '#flags' },
      expected: {
        href: `${site}/docs/commands/?x=1#flags`,
        textContent: 'Open this page on kedgr.pages.dev',
      },
    },
  ];

  const actual = cases.map(({ location }) => {
    const link = { href: staticLink[1], textContent: staticLink[2] };
    const document = {
      getElementById(id: string) {
        assert.equal(id, 'go');
        return link;
      },
    };
    runInNewContext(script, { document, location });
    return link;
  });
  assert.deepEqual(
    actual,
    cases.map(({ expected }) => expected),
  );
});

test('the moved bundle has no 404 page', () => {
  assert.ok(
    !existsSync(new URL('404.html', moved)),
    'A top-level 404.html turns off the Pages fallback to the moved notice',
  );
});
