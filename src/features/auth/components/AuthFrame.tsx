import Image from 'next/image';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { BRAND_NAME } from '@/lib/seo/site';

interface AuthFrameProps {
  title: string;
  subtitle: string;
  /** Next to the language switcher. */
  action?: React.ReactNode;
  children: React.ReactNode;
}

export function AuthFrame({ title, subtitle, action, children }: AuthFrameProps) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#f6f7f8]">
      <div className="flex items-center justify-end gap-3 p-4">
        <LanguageSwitcher />
        {action}
      </div>
      <main className="flex flex-1 items-center justify-center px-4 pb-20">
        <div className="w-full max-w-md rounded-2xl border border-[#e5e7eb] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <Image src="/logo.svg" alt="" width={40} height={40} priority />
            <p className="text-base font-bold text-[#111518]">{BRAND_NAME}</p>
          </div>
          <h1 className="mt-6 text-2xl font-bold tracking-tight text-[#111518]">{title}</h1>
          <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </main>
    </div>
  );
}
