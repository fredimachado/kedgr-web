import source from '../content/kedgr/source.json' with { type: 'json' };

export const SITE = {
  name: 'Kedgr',
  tagline: 'Deploy and manage Docker apps from one terminal.',
  description:
    'Deploy Docker apps across your own servers with one CLI. Keep your servers private, automate backups and monitor your apps from the terminal.',
  repo: 'https://github.com/fredimachado/kedgr',
  examples: 'https://github.com/fredimachado/kedgr-examples',
  releases: 'https://github.com/fredimachado/kedgr/releases',
  /** Latest stable release on GitHub when the docs were synced (scripts/sync-docs.mjs). */
  release: source.release,
} as const;

export type NavLink = { label: string; href: string; external?: boolean };

export const primaryNav: NavLink[] = [
  { label: 'Docs', href: '/docs/' },
  { label: 'Compare', href: '/compare/' },
  { label: 'Releases', href: SITE.releases, external: true },
];

export type Version = { label: string; href: string; note?: string; external?: boolean };

// The docs follow the main branch of the kedgr repository. Released versions live on GitHub.
export const versions: Version[] = [
  { label: 'main', href: '/docs/', note: 'these docs' },
  { label: 'Releases', href: SITE.releases, note: SITE.release, external: true },
];

export const footerLinks: { title: string; links: NavLink[] }[] = [
  {
    title: 'Docs',
    links: [
      { label: 'Documentation', href: '/docs/' },
      { label: 'Step by step', href: '/docs/prepare-a-server-and-set-it-up/' },
      { label: 'Reference', href: '/docs/commands/' },
      { label: 'Specification', href: '/docs/spec/summary/' },
    ],
  },
  {
    title: 'Project',
    links: [
      { label: 'GitHub', href: SITE.repo, external: true },
      { label: 'Releases', href: SITE.releases, external: true },
      { label: 'kedgr-examples', href: SITE.examples, external: true },
    ],
  },
  {
    title: 'This site',
    links: [
      { label: 'Why Kedgr', href: '/#why' },
      { label: 'Terminal UI', href: '/#terminal-ui' },
      { label: 'How Kedgr compares', href: '/compare/' },
    ],
  },
];
