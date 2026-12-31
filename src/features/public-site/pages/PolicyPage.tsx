import { Link } from '@/i18n/navigation';
import type { AppMessages } from '@/i18n/messages';
import { PageTitle, SubPage } from '../components/layout';

export const POLICIES = [
  { key: 'privacy', path: '/privacy' },
  { key: 'booking', path: '/booking-rules' },
  { key: 'terms', path: '/terms' },
] as const;

export type Policy = (typeof POLICIES)[number]['key'];

/** The texts are whole documents, so they come as they are in the translation file. */
export function PolicyPage({ policy, texts }: { policy: Policy; texts: AppMessages['legal'] }) {
  const { title, intro, parts } = texts[policy];
  return (
    <SubPage>
      <PageTitle title={title}>{intro}</PageTitle>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 md:grid-cols-[212px_minmax(0,68ch)] md:gap-12">
        <nav
          aria-label={texts.nav}
          className="no-scrollbar flex gap-0.5 max-md:-mx-4 max-md:overflow-x-auto max-md:px-4 max-md:py-1 md:sticky md:top-22 md:grid"
        >
          {POLICIES.map(({ key, path }) => (
            <Link
              key={key}
              href={path}
              aria-current={key === policy ? 'page' : undefined}
              className="focus-ring flex min-h-11 shrink-0 items-center rounded-full px-3.5 font-medium text-muted-ink transition-colors hover:bg-fill aria-[current]:bg-card aria-[current]:font-semibold aria-[current]:text-primary aria-[current]:shadow-thumb"
            >
              {texts[key].short}
            </Link>
          ))}
        </nav>
        <article className="grid gap-7.5 text-[16px] leading-[1.7]">
          {parts.map((part) => (
            <section key={part.title}>
              <h2 className="mb-2 text-[20px] font-bold tracking-[-0.025em]">{part.title}</h2>
              <div className="grid gap-2.5">
                {part.body.map((block, index) =>
                  Array.isArray(block) ? (
                    <ul key={index} className="grid list-disc gap-1.5 pl-5 marker:text-muted-foreground">
                      {block.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  ) : (
                    <p key={index}>{block}</p>
                  ),
                )}
              </div>
            </section>
          ))}
          <p className="text-sm text-muted-foreground">{texts.updated}</p>
        </article>
      </div>
    </SubPage>
  );
}
