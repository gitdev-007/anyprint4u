import type { APIRoute } from 'astro';
import { servicePages } from '../data/services';
import { DEFAULT_SITE_URL } from '../lib/constants';

export const GET: APIRoute = ({ site }) => {
  const baseUrl = (site ? site.toString() : DEFAULT_SITE_URL).replace(/\/$/, '');

  const staticPaths = [
    '/',
    '/work/',
    '/services/',
    '/gifting/',
    '/studio/',
    '/contact/',
    '/policy/',
    '/privacy/',
    '/terms/',
  ];

  const servicePaths = servicePages.map((s) => `/services/${s.slug}/`);
  const allUrls = [...staticPaths, ...servicePaths];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (path) => `  <url>
    <loc>${baseUrl}${path}</loc>
    <changefreq>weekly</changefreq>
  </url>`,
  )
  .join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
