// Downloads Kedgr's docs from the kedgr repository into src/content/kedgr/ (a snapshot that is
// committed) and records the latest stable release and the commit of its tag. Local sync can fall
// back to the existing snapshot. The Site workflow uses --strict to require a fresh sync.
import { execFile } from 'node:child_process';
import { mkdir, writeFile, access } from 'node:fs/promises';
import { promisify } from 'node:util';

const REPO = 'fredimachado/kedgr';
const FILES = ['user-guide.md', 'spec-v1.md'];
const OUT = new URL('../src/content/kedgr/', import.meta.url);
const execFileAsync = promisify(execFile);

async function get(url) {
  const res = await fetch(url, {
    headers: { 'user-agent': 'kedgr-web-sync-docs' },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res;
}

async function lsRemote(refs) {
  const { stdout } = await execFileAsync(
    'git',
    ['ls-remote', '--exit-code', `https://github.com/${REPO}.git`, ...refs],
    { timeout: 20_000 },
  );
  return stdout;
}

async function exists(file) {
  try {
    await access(new URL(file, OUT));
    return true;
  } catch {
    return false;
  }
}

/** The docs of the latest stable release, all read at the commit of its tag. */
export async function latestDocs({ get, lsRemote }) {
  // Resolve the latest stable release first, then the commit of its tag, then the files at that
  // commit, so the snapshot matches the release the site shows. GitHub redirects releases/latest to
  // the latest stable tag page.
  const { url } = await get(`https://github.com/${REPO}/releases/latest`);
  const release = /\/releases\/tag\/(v\d+\.\d+\.\d+)$/.exec(url)?.[1];
  if (!release) throw new Error(`No stable Kedgr release at ${url}`);
  // An annotated tag also lists its commit, as `<tag>^{}`, after the tag itself.
  const tag = `refs/tags/${release}`;
  const stdout = await lsRemote([tag, `${tag}^{}`]);
  const [sha] = stdout.trim().split('\n').at(-1).split(/\s+/);
  if (!/^[0-9a-f]{40}$/.test(sha))
    throw new Error(`Git returned no commit SHA for Kedgr ${release}`);
  const bodies = await Promise.all(
    FILES.map(async (f) => [
      f,
      await (await get(`https://raw.githubusercontent.com/${REPO}/${sha}/docs/${f}`)).text(),
    ]),
  );
  return {
    source: { repo: REPO, sha, release, files: FILES.map((f) => `docs/${f}`) },
    bodies,
  };
}

if (import.meta.main) {
  try {
    const { source, bodies } = await latestDocs({ get, lsRemote });
    await mkdir(OUT, { recursive: true });
    for (const [f, text] of bodies) await writeFile(new URL(f, OUT), text);
    await writeFile(new URL('source.json', OUT), JSON.stringify(source, null, 2) + '\n');
    console.log(
      `sync-docs: ${FILES.join(', ')} at ${source.sha.slice(0, 7)}, release ${source.release}`,
    );
  } catch (error) {
    if (process.argv.includes('--strict')) throw error;

    const have = (await Promise.all([...FILES, 'source.json'].map(exists))).every(Boolean);
    console.warn(`sync-docs: WARNING ${error.message}`);
    console.warn(
      have
        ? 'sync-docs: keeping the existing snapshot in src/content/kedgr/'
        : 'sync-docs: no snapshot present, the build will fail',
    );
    process.exitCode = have ? 0 : 1;
  }
}
