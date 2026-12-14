// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { unified, rehypeHeadingIds } from '@astrojs/markdown-remark';
import { kedgrThemes } from './src/lib/kedgr-themes';
import { shikiFrame } from './src/lib/shiki-frame';
import { rehypeProse } from './src/lib/rehype-prose';

// The design system pages (src/design) are a working reference. They are served by `npm run dev`
// only, and the built site has no /design.
const designPages = {
  name: 'design-pages',
  hooks: {
    /** @param {import('astro').HookParameters<'astro:config:setup'>} options */
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command !== 'dev') return;
      injectRoute({ pattern: '/design', entrypoint: './src/design/index.astro' });
      injectRoute({
        pattern: '/design/docs-sample',
        entrypoint: './src/design/docs-sample.astro',
      });
    },
  },
};

// https://astro.build/config
export default defineConfig({
  site: 'https://kedgr.pages.dev',
  // Each page is /path/index.html: the URLs Pagefind and the sitemap list end in a slash.
  trailingSlash: 'always',
  integrations: [sitemap(), designPages],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    // Fenced blocks, tables and alerts get Kedgr's markup from these (see src/lib).
    // rehypeHeadingIds runs first so rehypeProse can link to the heading ids.
    processor: unified({ rehypePlugins: [rehypeHeadingIds, rehypeProse] }),
    shikiConfig: {
      themes: kedgrThemes,
      // The colours come from CSS variables (see global.css), not from inline styles.
      defaultColor: false,
      transformers: [shikiFrame()],
    },
  },
});
