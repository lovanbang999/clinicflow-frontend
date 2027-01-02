import { PublicRoute } from '@/features/auth/components/PublicRoute';
import { ScopedMessages } from '@/i18n/ScopedMessages';
import { noIndexMetadata } from '@/lib/seo/metadata';

export const metadata = noIndexMetadata;

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <ScopedMessages scope="auth">
      <PublicRoute>{children}</PublicRoute>
    </ScopedMessages>
  );
}
