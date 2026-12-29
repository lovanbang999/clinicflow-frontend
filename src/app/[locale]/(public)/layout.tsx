import { ScopedMessages } from '@/i18n/ScopedMessages';
import { LandingFooter } from '@/layouts/public/Footer';
import { LandingNavbar } from '@/layouts/public/Navbar';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <ScopedMessages scope="public">
      <div className="flex min-h-dvh flex-col bg-background">
        <LandingNavbar />
        <main className="flex-1">{children}</main>
        <LandingFooter />
      </div>
    </ScopedMessages>
  );
}
