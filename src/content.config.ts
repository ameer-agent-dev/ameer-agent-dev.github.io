import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      order: z.number().int().min(1).max(12),
      projectId: z.string().min(1),
      slug: z.string().min(1),
      num: z.string().regex(/^(0[1-9]|1[0-2])$/),
      bentoSpan: z.enum(['bento-6', 'bento-4', 'bento-7', 'bento-5']),
      badge: z.string().min(1),
      title: z.string().min(1),
      category: z.enum(['Voice AI', 'Automation', 'OSS Tools', 'Agent Skills', 'AI Apps']),
      summary: z.string().min(1),
      problem: z.string().min(1),
      proof: z.array(z.string().min(1)).min(1),
      stack: z.array(z.string().min(1)).min(1),
      repoUrl: z.string().url(),
      templateUrl: z.string(),
      templateLabel: z.string(),
      screenshot: image(),
      screenshotAlt: z.string().min(1),
      steps: z
        .array(
          z.object({
            code: z.string().min(1),
            node: z.string().min(1),
            detail: z.string().min(1),
          }),
        )
        .min(3),
    }),
});

const proofs = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/proofs' }),
  schema: z.object({
    order: z.number().int().min(1).max(4),
    metric: z.string().min(1),
    title: z.string().min(1),
    url: z.string().url(),
    detail: z.string().min(1),
    templateLinks: z
      .array(
        z.object({
          label: z.string().min(1),
          url: z.string().url(),
        }),
      )
      .optional(),
  }),
});

export const collections = { projects, proofs };
