import { LandingNavbar } from '@/layouts/public/Navbar';
import { LandingFooter } from '@/layouts/public/Footer';

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white">
      <LandingNavbar />
      <main className="flex-grow">{children}</main>
      <LandingFooter />
    </div>
  );
}
