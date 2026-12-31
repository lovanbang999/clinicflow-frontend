import type { MetadataRoute } from 'next';
import { canBeIndexed, getPrivateRobotsPaths, getSiteUrl } from '@/lib/seo/site';

/**
 * Blocked by default. Search engines only obey "noindex" on a page they may
 * read, so blocking is done by the header and the tag of every page
 * (next.config.ts, metadata.ts) and this file keeps the public pages readable.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api', ...getPrivateRobotsPaths()],
    },
    sitemap: canBeIndexed() ? `${getSiteUrl()}/sitemap.xml` : undefined,
  };
}
