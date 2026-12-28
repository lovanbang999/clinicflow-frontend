import { canOpenPage, staffHome } from '@/lib/auth/staff-pages';
import type { User } from '@/types/user';

export const homeOf = (user: User) =>
  user.accountType === 'STAFF' ? staffHome(user) : '/patient';

/**
 * Where a signed-in person goes: back to the page they came from when it is
 * inside the app and theirs to open, otherwise to their first screen.
 * The result has no locale; the router adds it.
 */
export function landingPath(user: User, callbackUrl?: string | null): string {
  if (user.isPasswordTemp) return '/change-password';
  const home = homeOf(user);
  if (!callbackUrl?.startsWith('/') || /^\/\/|\\/.test(callbackUrl)) return home;

  const target = callbackUrl.replace(/^\/(vi|en)(?=[/?]|$)/, '') || '/';
  const path = target.split(/[?#]/)[0];
  const isTheirs =
    user.accountType === 'STAFF'
      ? canOpenPage(user, path)
      : path === '/patient' || path.startsWith('/patient/');
  return isTheirs ? target : home;
}
