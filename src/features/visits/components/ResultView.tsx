'use client';

import { useTranslations } from 'next-intl';
import { FileIcon } from '@phosphor-icons/react';
import { ReferenceRange } from '@/components/clinic/ReferenceRange';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { isLabImage, openLabFile, splitLabFileUrls } from '@/features/lab/api/lab-files';
import { useLabFileSrc } from '@/features/lab/hooks/useLabFileSrc';
import { resultSummary } from '@/features/lab/utils/result-summary';
import { useAction } from '@/hooks/useAction';
import { useParameterName } from '@/hooks/useParameterName';
import type { VisitOrder } from '@/types';

const numberOf = (value: number | string | null | undefined) =>
  value === null || value === undefined ? undefined : Number(value);

function ResultImage({ url, label }: { url: string; label: string }) {
  const { src } = useLabFileSrc(url);
  const { run } = useAction();
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => run(() => openLabFile(url))}
      className="focus-ring size-24 overflow-hidden rounded-xl bg-fill"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- private file, shown from memory */}
      {src && <img src={src} alt="" className="size-full object-cover" />}
    </button>
  );
}

/** Pictures and papers of a result. They open in a new tab. */
export function ResultFiles({ urls }: { urls: readonly string[] }) {
  const t = useTranslations('care.result');
  const { run } = useAction();
  if (!urls.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {urls.map((url, index) =>
        isLabImage(url) ? (
          <ResultImage key={url} url={url} label={t('file', { number: index + 1 })} />
        ) : (
          <Button key={url} type="button" size="sm" variant="secondary" onClick={() => run(() => openLabFile(url))}>
            <Icon icon={FileIcon} size={17} />
            {t('file', { number: index + 1 })}
          </Button>
        ),
      )}
    </div>
  );
}

type Result = Pick<
  VisitOrder,
  'values' | 'resultText' | 'specialistNote' | 'explanation' | 'isAbnormal' | 'files' | 'resultFileUrl' | 'alert'
>;

/** What was found: numbers with their range, then words, then pictures. */
export function ResultView({ order }: { order: Result }) {
  const t = useTranslations('care.result');
  const parameterName = useParameterName();
  const text = resultSummary(order.resultText);
  const files = order.files?.length ? order.files : splitLabFileUrls(order.resultFileUrl);

  return (
    <div className="grid gap-2">
      {order.alert && (
        <p className="font-medium text-destructive">{t('critical', { finding: order.alert.finding })}</p>
      )}
      {!!order.values?.length && (
        <div className="divide-y divide-border">
          {order.values.map((value) => (
            <ReferenceRange
              key={value.code}
              name={parameterName(value)}
              value={Number(value.value)}
              unit={value.unit ?? undefined}
              low={numberOf(value.low)}
              high={numberOf(value.high)}
            />
          ))}
        </div>
      )}
      {text && <p className="whitespace-pre-line">{text}</p>}
      {order.specialistNote && <p className="whitespace-pre-line text-muted-foreground">{order.specialistNote}</p>}
      {order.isAbnormal && !order.values?.some(({ isAbnormal }) => isAbnormal) && (
        <Badge variant="warn" className="justify-self-start">
          {t('abnormal')}
        </Badge>
      )}
      <ResultFiles urls={files} />
      {order.explanation && (
        <p className="rounded-xl bg-muted px-3.5 py-2.5">
          <span className="block text-sm text-muted-foreground">{t('explanation')}</span>
          {order.explanation}
        </p>
      )}
    </div>
  );
}
