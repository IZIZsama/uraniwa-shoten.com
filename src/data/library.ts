import { getCollection, type CollectionEntry } from 'astro:content';
export type Post = CollectionEntry<'articles'>;
export async function library() {
  const posts = await getCollection('articles');
  return posts.sort((a, b) => b.data.date.localeCompare(a.data.date) || a.id.localeCompare(b.id));
}
export const urlFor = (post: Post) => '/articles/' + post.id + '/';
export const displayDate = (date: string) => date.replaceAll('-', '.');
