# kedgr-web

Kedgr was called Berthy up to v1.0.1; the old page addresses redirect (`public/_redirects`).

The website for [Kedgr](https://github.com/fredimachado/kedgr): the home page, and the
documentation built from the kedgr repository's user guide and v1 spec, with search.

Astro 7, Tailwind CSS 4 (tokens in CSS with `@theme`), Shiki for code, Geist and Geist Mono
self-hosted through Fontsource, Lucide icons inlined at build time, Pagefind for search. No UI
framework: a few small vanilla scripts (copy, tabs, search palette, menus, scroll spy).

## Commands

```sh
npm install
npm run dev          # http://localhost:4321 (search needs the built site)
npm run sync-docs    # refresh the docs snapshot from the kedgr repository
npm run build        # build from the local docs snapshot and index with Pagefind, into dist/
npm run preview      # serve dist/ (the search works here)
npm run check        # astro check (types, templates)
npm test             # unit tests for the docs splitter and the live preview (node --test)
npm run og           # regenerate public/og.png
npm run check:links  # every internal link and #fragment in dist/ resolves
npm run check:preview  # every manifest the live preview can show passes kedgr config validate
npm run format       # Prettier with the Astro plugin
```

Node 24 (`.nvmrc`).

## Pages

- `/` introduces the CLI, private networking and terminal UI. Its live preview
  (`src/lib/manifest-preview.ts`) builds the todo app's `kedgr.yml` from the parts a visitor picks.
  `npm run check:preview` runs `kedgr config validate` on all 64 combinations; it needs a Kedgr CLI,
  so CI does not run it.
- `/compare/` compares Kedgr with five other deployment tools. Keep its sources and dates in sync with [Kedgr’s comparison](https://github.com/fredimachado/kedgr/blob/main/docs/comparison.md).
- `/docs/` the docs landing page, and `/docs/<slug>/` for each page (47 pages, four groups).
- `/design/` and `/design/docs-sample/` the design system showcase and a sample docs page, in
  `src/design`. `npm run dev` serves them. The built site does not have them (see `designPages` in
  `astro.config.mjs`).
- `/404.html`, `/sitemap-index.xml`, `/robots.txt`, `/release.txt`, `/og.png` (the 1200x630 social image).
  `npm run og` makes the image from `scripts/og.ts` and needs Chrome, Chromium or Edge
  (`CHROME_PATH` can name another browser executable). Run it by hand when the name, tagline,
  headline, mark or address changes. CI does not run it.

## Where the docs come from

`scripts/sync-docs.mjs` resolves GitHub's latest stable Kedgr release, finds the commit of that tag,
downloads `docs/user-guide.md` and `docs/spec-v1.md` at that commit into `src/content/kedgr/`, and
writes the release and commit to `source.json`. The home page and the version menu show that release.
A docs fix on Kedgr's `main` shows up with the next release. `npm run build` uses the local snapshot
and works offline. Run `npm run sync-docs` to refresh it. If the download fails, the script warns and
keeps the snapshot. The Site workflow runs `npm run sync-docs -- --strict` once before checks and
requires it to succeed. The checks and build then use the same docs revision.

`src/lib/split-guide.ts` is the single place that turns the two files into pages. It is pure and
unit-tested (`tests/split-guide.test.ts`):

| Source                                                                                            | Becomes                                                                                                                               |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Guide: "How to read the commands", "1. What Kedgr is", "2. Words you will see", "3. The todo app" | **Getting started**, 4 pages                                                                                                          |
| Guide: each "### Step N. Title" of "4. Step by step"                                              | **Step by step**, 16 pages: the 15 steps and "Add a second server". A step's title keeps "Step N."; its sidebar label and slug do not |
| Guide: each "###" of "5. Reference", and "6. Limits and what is not there yet"                    | **Reference**, 9 pages                                                                                                                |
| Spec: each "##"                                                                                   | **Specification**, 18 pages at `/docs/spec/<slug>/`                                                                                   |

- "## Contents" is dropped (the sidebar replaces it); the guide's introduction is the docs landing page.
- A page's sub-headings move up one or two levels, so the page title is the only h1.
- Slugs are the heading in kebab case without numbering, for example `the-first-deploy`. A test pins
  them, because changing one breaks published URLs.
- Every `](#anchor)` link is rewritten to the page that holds the heading, plus `#id` for a
  sub-heading. A link into the other file (`spec-v1.md#...`) works the same way. Links to files in the
  repository become `https://github.com/fredimachado/kedgr/blob/<release>/<path>` (or `/tree/<release>/`
  for folders). **A link that resolves nowhere fails the build and names the page and the link.** So does a
  new `##` section in the guide that the splitter does not know: add it to `guideDrafts()`.
- `src/lib/docs-loader.ts` is the content-collection loader that turns the pages into the `docs`
  collection; `src/lib/docs-source.ts` reads the snapshot.

## Search

The Cmd/Ctrl+K palette loads Pagefind (`/pagefind/pagefind.js`) the first time it opens. Only the
article of a docs page is indexed (`data-pagefind-body`), under its group name. In `astro dev` there is
no index, and the palette says so.

## Install scripts

`public/install.sh` (Linux and macOS) and `public/install.ps1` (Windows) are served at `/install.sh` and
`/install.ps1`, as plain text (`public/_headers`). The home page leads with them:

```bash
curl -fsSL https://kedgr.com/install.sh | sh
```

```powershell
irm https://kedgr.com/install.ps1 | iex
```

Each downloads `kedgr-<os>-<arch>` and `checksums.txt` from the latest release of the kedgr repository,
stops when the hash does not match, and installs the binary: `/usr/local/bin/kedgr` (with `sudo` when
needed), or `%LOCALAPPDATA%\Programs\kedgr\kedgr.exe`, whose folder is added to the user PATH. Neither
names a version, so a new release needs no change here. The settings (`KEDGR_VERSION`,
`KEDGR_INSTALL_DIR`, `KEDGR_RELEASE_URL`, and `KEDGR_NO_MODIFY_PATH` on Windows) are listed at the top
of each script. The scripts name `kedgr.com` in their comments and messages; change it there too if
a custom domain replaces it. `.gitattributes` keeps `install.sh` on LF line endings.

## Deploying: Cloudflare Pages

`.github/workflows/site.yml` checks and builds on every push and pull request. On main, a push or a
manual run also deploys `dist/` to the Cloudflare Pages project `kedgr`, when both secrets exist.
Without them the deploy job ends with a notice.

`.github/workflows/release-check.yml` runs every 15 minutes. It compares GitHub's latest Kedgr release
with `/release.txt` on kedgr.com and starts the Site workflow when they differ, so a new release
publishes the site. It needs no secret: the default `GITHUB_TOKEN` can start workflows in this
repository.

`moved/` is the static notice served at `https://berthy.pages.dev`. The workflow deploys it to the
Pages project `berthy` after deploying the Kedgr site. Remove the moved notice deploy step before
removing the old Pages project.

The Pages project `kedgr` must exist before the first deploy from `main`. Create it as a
"Direct Upload" project with `main` as its production branch, served at `https://kedgr.com`.
The deploy needs two repository secrets:

1. `CLOUDFLARE_ACCOUNT_ID`: the id of the Cloudflare account that owns the project.
2. `CLOUDFLARE_API_TOKEN`: an API token with **Account → Cloudflare Pages → Edit**.

`site` in `astro.config.mjs` is `https://kedgr.com` (canonical URLs and the sitemap come from it); change it, `SITE`
in `scripts/check-links.mjs` and the `Sitemap` line in `public/robots.txt` if a custom domain replaces it. Dependabot updates npm packages and
actions weekly. Every action in the workflow is pinned by commit SHA.

## Design system

Tokens are in `src/styles/global.css`: raw scales (`neutral`, `violet`, `blue`), semantic roles (`bg`,
`surface`, `fg`, `accent`, and so on), type, radii, shadows and motion. They mirror the design file in
Paper. The site is dark only. Components in `src/components` use roles only. `/design` shows all of
it, with live contrast ratios, under `npm run dev` only.

- **Colour:** near-black surfaces, white text and one violet accent (`#6c4ff0`), with the terminal
  UI's own violet (`#9d8cff`) for accent text. Blue (`#146ef5`) is kept for what AI agents do.
- **Type:** Geist for the interface and headings, Geist Mono for code.
- **Logo:** a "K" drawn as a quay post with two mooring lines made fast to it (`src/components/Logo.astro`).
- **Layout of the docs**, after Laravel's: top bar, collapsible sidebar, the article, and "On this
  page". Below `lg` the sidebar is a drawer; below `xl` the table of contents hides.

Rendered Markdown gets its code blocks, heading anchors, tables and `> [!NOTE]` callouts from
`src/lib/shiki-frame.ts` and `src/lib/rehype-prose.ts`.

## Accessibility

Skip link, landmarks, visible focus, keyboard-operable menus, tabs and palette (a native `<dialog>`),
`aria-current` for the current page, `prefers-reduced-motion` respected. axe-core (WCAG 2.2 AA and
best-practice rules) reported nothing on the home page, docs pages and 404 at 390, 768 and 1440px
before the December 2026 redesign. It has not been run again since.

## License

MIT. See [LICENSE](LICENSE).
