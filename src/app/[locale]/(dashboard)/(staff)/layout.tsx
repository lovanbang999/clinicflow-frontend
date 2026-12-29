import { ScopedMessages } from '@/i18n/ScopedMessages';
import { StaffLayout } from '@/layouts/staff/StaffLayout';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <ScopedMessages scope="staff">
      <StaffLayout>{children}</StaffLayout>
    </ScopedMessages>
  );
}
