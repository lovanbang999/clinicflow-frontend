import { BRAND_NAME } from '@/lib/seo/site';

/** Fills `{brand}` in every message, so screens do not have to pass it. */
export function withBrand<T extends object>(messages: T): T {
  return JSON.parse(JSON.stringify(messages).replaceAll('{brand}', BRAND_NAME));
}
