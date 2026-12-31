import type { APIRoute } from 'astro';
import { library, urlFor } from '../data/library';
import { categoryIds } from '../data/categories';
export const GET: APIRoute = async ({ site }) => {
  const paths = [
    '/',
    '/articles/',
    '/category/',
    '/about/',
    '/privacy/',
    '/contact/',
    ...categoryIds.map((id) => '/category/' + id + '/'),
    ...(await library()).filter((p) => !p.data.sample).map(urlFor),
  ];
  const urls = paths.map((p) => '<url><loc>' + new URL(p, site).href + '</loc></url>').join('\n');
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls +
      '\n</urlset>',
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
