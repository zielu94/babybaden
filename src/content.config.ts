import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    author: z.string().default('babybaden.de Redaktion'),
    category: z.enum(['Ratgeber', 'Produktvergleich', 'Tipps']).default('Ratgeber'),
    tags: z.array(z.string()).default([]),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    canonicalUrl: z.string().url().optional(),
    affiliateDisclosure: z.boolean().default(false),
    // Vertrauenssignale (E-E-A-T)
    sources: z.array(z.object({
      title: z.string(),
      url: z.string().url(),
      publisher: z.string().optional(),
    })).optional(),
    medicalReviewer: z.string().optional(),
    reviewerTitle: z.string().optional(),
    reviewDate: z.coerce.date().optional(),
  }),
});

export const collections = { blog };
