import { z } from 'zod';
import { postStatuses } from '@/lib/db/schema';

export const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : null));

export const postFormSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  slug: z
    .string()
    .trim()
    .min(1, 'Slug is required')
    .max(200)
    .regex(slugRegex, 'Use lowercase letters, numbers, and hyphens'),
  excerpt: z.string().trim().max(400, 'Keep the excerpt under 400 characters').default(''),
  content: z.string().default(''),
  image: z.string().trim().max(500).default(''),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  status: z.enum(postStatuses).default('draft'),
  seoTitle: optionalText(200),
  seoDescription: optionalText(400),
  ogImage: optionalText(500),
});

export type PostFormValues = z.infer<typeof postFormSchema>;
