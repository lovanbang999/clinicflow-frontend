import { afterEach, describe, expect, it, vi } from 'vitest';

import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { clinicJsonLd } from '@/lib/seo/json-ld';
import { createPageMetadata } from '@/lib/seo/metadata';

const page = { locale: 'en', path: '/services', title: 'Services', description: 'Prices' };
const answers: Record<string, unknown> = {
  '/services': [
    { id: 's1', category: { type: 'LAB' } },
    { id: 's2', category: { type: 'EXAMINATION' } },
  ],
  '/users/public/doctors?limit=100': { users: [{ id: 'd1' }] },
};

const openSite = (allow: string) => {
  vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://example.test');
  vi.stubEnv('NEXT_PUBLIC_ALLOW_INDEXING', allow);
};

describe('search engines', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('stay out unless somebody lets them in', async () => {
    for (const allow of ['', 'false']) {
      openSite(allow);
      expect(createPageMetadata(page).robots).toMatchObject({ index: false, follow: false });
      expect(await sitemap()).toEqual([]);
      expect(robots().sitemap).toBeUndefined();
    }
  });

  it('get every public page in every language once they may come', async () => {
    openSite('true');
    vi.stubGlobal('fetch', (url: string) =>
      Promise.resolve(Response.json({ data: answers[url.replace(/^.*\/api/, '')] })),
    );

    expect(createPageMetadata(page).robots).toMatchObject({ index: true });
    expect(createPageMetadata({ ...page, noIndex: true }).robots).toMatchObject({ index: false });

    const entries = await sitemap();
    const urls = entries.map(({ url }) => url);
    expect(urls).toContain('https://example.test/vi/services/s1');
    // Consultations have no page of their own
    expect(urls).not.toContain('https://example.test/vi/services/s2');
    expect(urls).toContain('https://example.test/en/doctors/d1');
    expect(urls).toContain('https://example.test/en/privacy');
    expect(entries.find(({ url }) => url.endsWith('/en/about'))?.alternates?.languages).toEqual({
      vi: 'https://example.test/vi/about',
      en: 'https://example.test/en/about',
      'x-default': 'https://example.test/vi/about',
    });
    expect(robots().sitemap).toBe('https://example.test/sitemap.xml');
  });

  it('still get the fixed pages when the backend is down', async () => {
    openSite('true');
    vi.stubGlobal('fetch', () => Promise.reject(new Error('down')));
    expect((await sitemap()).length).toBeGreaterThan(0);
  });
});

it('describes the clinic without what it does not know', () => {
  openSite('false');
  const data = clinicJsonLd('en', {
    name: 'Seedwell',
    openDays: ['MONDAY'],
    openTime: '07:30',
    closeTime: '17:00',
    hasAssistant: false,
    medicalLead: null,
  });
  expect(data).toMatchObject({
    url: 'https://example.test/en',
    openingHoursSpecification: { dayOfWeek: ['Monday'], opens: '07:30', closes: '17:00' },
  });
  expect(JSON.parse(JSON.stringify(data))).not.toHaveProperty('address');
  vi.unstubAllEnvs();
});
