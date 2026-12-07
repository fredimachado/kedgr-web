import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { kedgrDocsLoader, kedgrIntroLoader } from './lib/docs-loader.ts';

const docs = defineCollection({
  loader: kedgrDocsLoader(),
  schema: z.object({
    url: z.string(),
    title: z.string(),
    label: z.string(),
    description: z.string(),
    group: z.enum(['getting-started', 'step-by-step', 'reference', 'specification']),
    order: z.number(),
    /** The file in the kedgr repository this page comes from, e.g. "docs/user-guide.md". */
    source: z.string(),
    /** The Kedgr commit the snapshot was taken at. */
    sha: z.string(),
  }),
});

const intro = defineCollection({ loader: kedgrIntroLoader(), schema: z.object({}) });

export const collections = { docs, intro };
