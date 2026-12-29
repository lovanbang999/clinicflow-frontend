import { ScopedMessages } from '@/i18n/ScopedMessages';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ScopedMessages scope="doctor">{children}</ScopedMessages>;
}
