import { useAuthStore } from '@/lib/store/authStore';
import { can, type Permission } from './permissions';

/** `const allowed = usePermissions(); allowed('invoice.edit')` */
export function usePermissions() {
  const user = useAuthStore((state) => state.user);
  return (...anyOf: Permission[]) => can(user, ...anyOf);
}
