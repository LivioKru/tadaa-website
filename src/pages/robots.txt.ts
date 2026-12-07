import type { APIRoute } from 'astro';
import { isPreview } from '../lib/env';

export const GET: APIRoute = ({ site }) =>
  new Response(
    (isPreview
      ? ['# Vorschau: noch nicht für Suchmaschinen freigegeben', 'User-agent: *', 'Disallow: /', '']
      : ['User-agent: *', 'Allow: /', 'Disallow: /api/', 'Disallow: /brand', 'Disallow: /bestellen/danke', '', `Sitemap: ${new URL('sitemap-index.xml', site)}`, '']
    ).join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
