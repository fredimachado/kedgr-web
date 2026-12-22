import { test } from 'node:test';
import assert from 'node:assert/strict';
import { latestDocs } from '../scripts/sync-docs.mjs';

const TAG_SHA = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
const COMMIT_SHA = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';
const MAIN_SHA = 'cccccccccccccccccccccccccccccccccccccccc';
const RELEASE = 'v3.3.1';

function fakeLsRemote(linesByRef: Record<string, string[]>) {
  return async (refs: string[]) => {
    const lines: string[] = [];
    for (const ref of refs) {
      const own = linesByRef[ref];
      if (!own) throw new Error(`unexpected ref ${ref}`);
      lines.push(...own);
    }
    return lines.join('\n') + '\n';
  };
}

function trackingGet(latestUrl: string, bodies: Record<string, string> = {}) {
  const downloads: string[] = [];
  return {
    downloads,
    get: async (url: string) => {
      if (url.endsWith('/releases/latest')) return { url: latestUrl };
      downloads.push(url);
      const text = bodies[url];
      if (text === undefined) throw new Error(`unexpected get ${url}`);
      return { url, text: async () => text };
    },
  };
}

test("the docs are read at the commit of the latest release's tag", async () => {
  const tag = `refs/tags/${RELEASE}`;
  const { downloads, get } = trackingGet(
    `https://github.com/fredimachado/kedgr/releases/tag/${RELEASE}`,
    {
      [`https://raw.githubusercontent.com/fredimachado/kedgr/${COMMIT_SHA}/docs/user-guide.md`]:
        'guide',
      [`https://raw.githubusercontent.com/fredimachado/kedgr/${COMMIT_SHA}/docs/spec-v1.md`]:
        'spec',
    },
  );
  const { source, bodies } = await latestDocs({
    get,
    lsRemote: fakeLsRemote({
      [tag]: [`${TAG_SHA}\t${tag}`],
      [`${tag}^{}`]: [`${COMMIT_SHA}\t${tag}^{}`],
      'refs/heads/main': [`${MAIN_SHA}\trefs/heads/main`],
    }),
  });
  assert.deepEqual(downloads, [
    `https://raw.githubusercontent.com/fredimachado/kedgr/${COMMIT_SHA}/docs/user-guide.md`,
    `https://raw.githubusercontent.com/fredimachado/kedgr/${COMMIT_SHA}/docs/spec-v1.md`,
  ]);
  assert.equal(source.sha, COMMIT_SHA);
  assert.equal(source.release, RELEASE);
  assert.deepEqual(bodies, [
    ['user-guide.md', 'guide'],
    ['spec-v1.md', 'spec'],
  ]);
});

test('a lightweight tag gives its own commit', async () => {
  const tag = `refs/tags/${RELEASE}`;
  const { downloads, get } = trackingGet(
    `https://github.com/fredimachado/kedgr/releases/tag/${RELEASE}`,
    {
      [`https://raw.githubusercontent.com/fredimachado/kedgr/${TAG_SHA}/docs/user-guide.md`]:
        'guide',
      [`https://raw.githubusercontent.com/fredimachado/kedgr/${TAG_SHA}/docs/spec-v1.md`]: 'spec',
    },
  );
  const { source } = await latestDocs({
    get,
    lsRemote: fakeLsRemote({
      [tag]: [`${TAG_SHA}\t${tag}`],
      [`${tag}^{}`]: [],
    }),
  });
  assert.equal(source.sha, TAG_SHA);
  assert.deepEqual(downloads, [
    `https://raw.githubusercontent.com/fredimachado/kedgr/${TAG_SHA}/docs/user-guide.md`,
    `https://raw.githubusercontent.com/fredimachado/kedgr/${TAG_SHA}/docs/spec-v1.md`,
  ]);
});

test('a prerelease or a missing release is refused', async () => {
  for (const latestUrl of [
    'https://github.com/fredimachado/kedgr/releases/tag/v3.4.0-rc.1',
    'https://github.com/fredimachado/kedgr/releases',
  ]) {
    const { downloads, get } = trackingGet(latestUrl);
    await assert.rejects(
      () =>
        latestDocs({
          get,
          lsRemote: async () => {
            throw new Error('lsRemote should not run');
          },
        }),
      /No stable Kedgr release/,
    );
    assert.deepEqual(downloads, []);
  }
});
