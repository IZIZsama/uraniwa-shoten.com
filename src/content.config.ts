import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { article } from './data/schema';

export const collections = {
  articles: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/articles' }),
    schema: article,
  }),
};
