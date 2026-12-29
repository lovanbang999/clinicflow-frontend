import { routing } from './routing';

export { routing } from './routing';
export { Link, redirect, usePathname, useRouter, getPathname } from './navigation';

export const locales = routing.locales;
export type Locale = (typeof locales)[number];
