import { readdirSync, readFileSync } from 'node:fs';
import { createTranslator } from 'next-intl';
import { expect, it } from 'vitest';
import { withBrand } from '@/i18n/brand';
import { createPageMetadata } from '@/lib/seo/metadata';
import { BRAND_NAME } from '@/lib/seo/site';

const files = ['src', 'messages', 'public'].flatMap((folder) =>
  readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.(tsx?|json|svg|css)$/.test(file))
    .map((file) => `${folder}/${file}`),
);

it('fills the brand name and leaves other variables alone', () => {
  const t = createTranslator({
    locale: 'en',
    messages: withBrand({ copyright: '© {year} {brand}' }),
  });
  expect(t('copyright', { year: '2026' })).toBe(`© 2026 ${BRAND_NAME}`);
});

it('has no old name left in the interface', () => {
  expect(files.length).toBeGreaterThan(100);
  expect(files.filter((file) => /smart[ -]?clinic/i.test(readFileSync(file, 'utf8')))).toEqual([]);
});

it('writes the name in translations only as {brand}', () => {
  const messages = files.filter((file) => file.startsWith('messages'));
  expect(messages.filter((file) => /seedwell/i.test(readFileSync(file, 'utf8')))).toEqual([]);
});

it('does not repeat the brand in a page title', () => {
  const page = { locale: 'en', path: '/about', description: '' };
  expect(createPageMetadata({ ...page, title: `About ${BRAND_NAME}` }).title).toEqual({ absolute: `About ${BRAND_NAME}` });
  expect(createPageMetadata({ ...page, title: 'Doctors' }).title).toBe('Doctors');
});
