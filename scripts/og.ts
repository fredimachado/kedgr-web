import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { SITE } from '../src/lib/site.ts';

const width = 1200;
const height = 630;

// Keep these lines in sync with the headline in src/pages/index.astro.
export const OG_HEADLINE: readonly [string, string] = [
  'Dock your containers.',
  'Run your servers.',
];

export function escapeHtml(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function fontSource(url: string) {
  const escaped = url.replace(/["\\<\n\r\f]/g, (char) => `\\${char.charCodeAt(0).toString(16)} `);
  return `url("${escaped}") format("woff2")`;
}

export function ogPage(input: {
  name: string;
  tagline: string;
  host: string;
  headline: readonly [string, string];
  markSvg: string;
  sansFontUrl: string;
  monoFontUrl: string;
}): string {
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Social image</title>
<style>
  @font-face {
    font-family: Geist;
    src: ${fontSource(input.sansFontUrl)};
    font-weight: 100 900;
    font-display: block;
  }
  @font-face {
    font-family: 'Geist Mono';
    src: ${fontSource(input.monoFontUrl)};
    font-weight: 100 900;
    font-display: block;
  }
  body {
    position: relative;
    width: ${width}px;
    height: ${height}px;
    margin: 0;
    overflow: hidden;
    background: radial-gradient(ellipse 440px 410px at 83% 25%, #423a67, transparent 85%), #0b0a12;
    color: #e8e6f5;
    font-family: Geist;
  }
  header {
    position: absolute;
    top: 72px;
    left: 84px;
    display: flex;
    align-items: center;
    gap: 20px;
    font-size: 40px;
    font-weight: 600;
  }
  .mark svg { display: block; width: 64px; height: 64px; }
  h1 {
    position: absolute;
    top: 208px;
    left: 84px;
    margin: 0;
    font-size: 96px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -4px;
  }
  h1 span { display: block; color: #b8acff; }
  p {
    position: absolute;
    top: 478px;
    left: 84px;
    margin: 0;
    color: #a9a5c0;
    font-size: 28px;
  }
  footer {
    position: absolute;
    right: 84px;
    bottom: 74px;
    color: #8b87a3;
    font: 24px 'Geist Mono';
  }
</style>
<body>
  <header><span class="mark">${input.markSvg}</span><span>${escapeHtml(input.name)}</span></header>
  <h1>${escapeHtml(input.headline[0])}<span>${escapeHtml(input.headline[1])}</span></h1>
  <p>${escapeHtml(input.tagline)}</p>
  <footer>${escapeHtml(input.host)}</footer>
</body>
</html>`;
}

function browserPaths() {
  if (process.platform === 'win32') {
    const programs = process.env.ProgramFiles ?? 'C:\\Program Files';
    const programsX86 = process.env['ProgramFiles(x86)'] ?? 'C:\\Program Files (x86)';
    const localApps = process.env.LOCALAPPDATA;
    return [
      join(programs, 'Google/Chrome/Application/chrome.exe'),
      join(programsX86, 'Google/Chrome/Application/chrome.exe'),
      join(programsX86, 'Microsoft/Edge/Application/msedge.exe'),
      ...(localApps ? [join(localApps, 'Chromium/Application/chrome.exe')] : []),
    ];
  }
  if (process.platform === 'darwin') {
    return [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    ];
  }
  return [
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/microsoft-edge',
  ];
}

function readSite() {
  const config = readFileSync(new URL('../astro.config.mjs', import.meta.url), 'utf8');
  const site = /^\s*site:\s*['"]([^'"]+)['"]/m.exec(config)?.[1];
  if (!site) throw new Error('Expected the site address in astro.config.mjs');
  return site;
}

function fontUrl(file: string) {
  const bytes = readFileSync(
    new URL(`../node_modules/@fontsource-variable/${file}`, import.meta.url),
  );
  return `data:font/woff2;base64,${bytes.toString('base64')}`;
}

export function siteOgPage(): string {
  return ogPage({
    name: SITE.name,
    tagline: SITE.tagline,
    host: new URL(readSite()).host,
    headline: OG_HEADLINE,
    markSvg: readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8'),
    sansFontUrl: fontUrl('geist/files/geist-latin-wght-normal.woff2'),
    monoFontUrl: fontUrl('geist-mono/files/geist-mono-latin-wght-normal.woff2'),
  });
}

function writeOgImage() {
  const chromePath = process.env.CHROME_PATH;
  const browser = (chromePath === undefined ? browserPaths() : [chromePath]).find((path) =>
    statSync(path, { throwIfNoEntry: false })?.isFile(),
  );
  if (!browser) {
    console.error('Set CHROME_PATH to the executable for Chrome, Chromium or Edge.');
    process.exitCode = 2;
    return;
  }

  const dir = mkdtempSync(join(tmpdir(), 'kedgr-og-'));
  try {
    const html = join(dir, 'og.html');
    const screenshot = join(dir, 'og.png');
    writeFileSync(html, siteOgPage());

    const run = spawnSync(
      resolve(browser),
      [
        '--headless',
        `--screenshot=${screenshot}`,
        `--window-size=${width},${height}`,
        '--force-device-scale-factor=1',
        '--hide-scrollbars',
        // The load event can fire before the embedded fonts finish loading.
        '--virtual-time-budget=1000',
        `--user-data-dir=${join(dir, 'profile')}`,
        pathToFileURL(html).href,
      ],
      { encoding: 'utf8' },
    );
    if (run.error) throw run.error;
    if (run.status !== 0) {
      throw new Error(
        `Browser exited with ${run.signal ?? run.status}. ${run.stderr.trim()}`.trim(),
      );
    }

    const png = readFileSync(screenshot);
    if (
      png.length < 33 ||
      png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' ||
      png.readUInt32BE(8) !== 13 ||
      png.toString('ascii', 12, 16) !== 'IHDR'
    ) {
      throw new Error('Browser screenshot has an invalid PNG header.');
    }
    const actualWidth = png.readUInt32BE(16);
    const actualHeight = png.readUInt32BE(20);
    if (actualWidth !== width || actualHeight !== height) {
      throw new Error(
        `Browser screenshot was ${actualWidth}x${actualHeight}, expected ${width}x${height}.`,
      );
    }

    copyFileSync(screenshot, new URL('../public/og.png', import.meta.url));
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
  }
  console.log(`Wrote public/og.png (${width}x${height}).`);
}

if (import.meta.main) {
  try {
    writeOgImage();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
