import type { MetadataRoute } from 'next';
import { BRAND_NAME, BRAND_SHORT_NAME, SITE_THEME_COLOR } from '@/lib/seo/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND_NAME,
    short_name: BRAND_SHORT_NAME,
    description: 'Smart medical appointment and clinic queue management system.',
    start_url: '/vi',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: SITE_THEME_COLOR,
    icons: [
      {
        src: '/logo.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
