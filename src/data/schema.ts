import { z } from 'astro/zod';
import { categories } from './categories';

const product = z.object({
  name: z.string().trim().min(1),
  url: z.url({ protocol: /^https$/ }),
  price: z.number().int().nonnegative(),
});
export const article = z.object({
  title: z.string().trim().min(1),
  date: z.preprocess((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v), z.iso.date()),
  category: z.enum(Object.keys(categories) as [keyof typeof categories, ...(keyof typeof categories)[]]),
  thumbnail: z.union([
    z.literal(''),
    z.string().regex(/^\/images\/samples\/[a-zA-Z0-9_-]+\.(webp|png|jpe?g|avif)$/),
  ]),
  youtube_id: z
    .string()
    .regex(/^[a-zA-Z0-9_-]{11}$/)
    .optional(),
  products: z.array(product),
  tags: z.array(z.string().trim().min(1)),
  description: z.string().optional(),
  sample: z.boolean().default(false),
});
export const daily = z
  .object({
    updated: z.iso.date().nullable(),
    note: z.string(),
    items: z.array(product),
  })
  .refine(
    (d) => !d.items.length || (d.updated && d.note.trim()),
    '商品掲載時は更新日とセール期間・集計条件などの注記が必要です',
  );
export type Product = z.infer<typeof product>;
