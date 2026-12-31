import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const getApiUploadPattern = () => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) return undefined;

  try {
    const url = new URL(apiUrl);
    return {
      protocol: url.protocol.replace(':', '') as 'http' | 'https',
      hostname: url.hostname,
      port: url.port,
      pathname: '/uploads/**',
    };
  } catch {
    return undefined;
  }
};

const apiUploadPattern = getApiUploadPattern();

/** Old addresses, which people bookmarked and emails still contain. */
const MOVED: [from: string, to: string][] = [
  ['/receptionist', '/staff/reception'],
  ['/receptionist/check-in', '/staff/reception'],
  ['/receptionist/queue', '/staff/reception'],
  ['/receptionist/walkin-booking', '/staff/reception'],
  ['/receptionist/labs', '/staff/reception'],
  ['/receptionist/patients', '/staff/patients'],
  ['/receptionist/reports', '/staff'],
  ['/receptionist/billing/:rest*', '/staff/cashier'],
  ['/doctor', '/staff/doctor'],
  ['/doctor/consultation/:id', '/staff/doctor'],
  ['/doctor/examination/:id', '/staff/doctor'],
  ['/doctor/schedule', '/staff/schedule'],
  ['/doctor/patients', '/staff/my-patients'],
  ['/doctor/analytics', '/staff/my-report'],
  ['/doctor/settings', '/staff/profile'],
  ['/technician', '/staff/lab'],
  ['/technician/lab-worklist/:rest*', '/staff/lab'],
  ['/technician/history', '/staff/lab'],
  ['/admin/patients', '/staff/patients'],
  ['/admin/schedules', '/staff/schedule'],
  ['/admin/invoices/:rest*', '/staff/cashier'],
  ['/admin', '/staff/overview'],
  ['/admin/analytics', '/staff/reports'],
  ['/admin/revenue-report', '/staff/reports'],
  ['/admin/users', '/staff/team'],
  ['/admin/doctors', '/staff/team'],
  ['/admin/services', '/staff/catalog'],
  ['/admin/medicines', '/staff/catalog'],
  ['/admin/categories', '/staff/catalog'],
  ['/admin/rooms', '/staff/settings?tab=rooms'],
  ['/admin/settings', '/staff/settings'],
  ['/staff/approvals', '/staff/overview'],
  ['/staff/access-log', '/staff/compliance?tab=log'],
  ['/staff/emergency-review', '/staff/review'],
  ['/register', '/login'],
  ['/verify-email', '/login'],
  ['/patient/my-bookings/:rest*', '/patient/bookings/:rest*'],
  ['/patient/history', '/patient/records'],
  ['/patient/profile', '/patient/account'],
  ['/patient/settings', '/patient/account'],
];

const nextConfig: NextConfig = {
  // Pictures and files have no metadata of their own, a header covers them too
  headers: async () =>
    process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true'
      ? []
      : [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }],
  redirects: async () =>
    MOVED.map(([from, to]) => ({
      source: `/:locale(vi|en|en-XA)${from}`,
      destination: `/:locale${to}`,
      // Browsers keep a permanent one, also after the next move
      permanent: false,
    })),
  output: 'standalone',
  // Development only: the browser tests open the site by this address
  allowedDevOrigins: ['127.0.0.1'],
  // Otherwise `next dev` writes an AGENTS.md into the project
  agentRules: false,
  experimental: { agentUpgrade: false },
  reactCompiler: true,
  images: {
    unoptimized: process.env.PLAYWRIGHT_TEST === 'true',
    remotePatterns: [
      // Development
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8080',
        pathname: '/uploads/**',
      },
      { protocol: 'http', hostname: '127.0.0.1', port: '8080', pathname: '/uploads/**' },
      // google
      { protocol: 'https', hostname: 'lh3.googleusercontent.com', pathname: '/**' },
      // cloudinary
      { protocol: 'https', hostname: 'res.cloudinary.com', pathname: '/**' },
      // Long Chau CDN
      { protocol: 'https', hostname: 'cdn.nhathuoclongchau.com.vn', pathname: '/**' },
      ...(apiUploadPattern ? [apiUploadPattern] : []),
    ],
  }
};

export default withNextIntl(nextConfig);
