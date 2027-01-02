import Image from 'next/image';
import { Surface } from '@/components/core/Surface';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { LearningNotice } from '@/components/shared/LearningNotice';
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
    <div className="flex min-h-[100dvh] flex-col bg-surface">
      <LearningNotice />
      <div className="flex items-center justify-end gap-3 p-4">
        <LanguageSwitcher />
        {action}
      </div>
      <main className="flex flex-1 items-center justify-center px-4 pb-20">
        <Surface look="large" padding="none" className="w-full max-w-md p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <Image src="/logo.svg" alt="" width={40} height={40} priority />
            <p className="text-base font-bold">{BRAND_NAME}</p>
          </div>
          <h1 className="mt-6 text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1.5 text-sm text-muted-ink">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </Surface>
      </main>
    </div>
  );
}
