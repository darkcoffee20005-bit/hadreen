import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/env';
import { PUBLIC_TEMPLATES } from '@/templates';

/** The site, the catalogue and each design's page, and the demo invitations, one per design (personal invitations are never listed). */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/templates`, changeFrequency: 'weekly', priority: 0.9 },
    ...PUBLIC_TEMPLATES.map((t) => ({ url: `${base}/templates/${t.id}`, changeFrequency: 'monthly' as const, priority: 0.8 })),
    ...PUBLIC_TEMPLATES.map((t) => ({ url: `${base}/i/demo-${t.id}`, changeFrequency: 'monthly' as const, priority: 0.7 })),
  ];
}
