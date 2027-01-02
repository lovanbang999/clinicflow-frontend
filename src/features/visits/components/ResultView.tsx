'use client';

import { useTranslations } from 'next-intl';
import { ReferenceRange } from '@/components/clinic/ReferenceRange';
import { Badge } from '@/components/core/Badge';
import { splitLabFileUrls } from '@/features/lab/api/lab-files';
import { wordsBeside } from '@/features/lab/utils/result-summary';
import { useParameterName } from '@/hooks/useParameterName';
import type { VisitOrder } from '@/types';
import { ResultFiles } from './ResultFiles';

const numberOf = (value: number | string | null | undefined) =>
  value === null || value === undefined ? undefined : Number(value);

type Result = Pick<
  VisitOrder,
  | 'values'
  | 'resultText'
  | 'specialistNote'
  | 'explanation'
  | 'isAbnormal'
  | 'files'
  | 'resultFileUrl'
  | 'alert'
>;

/** What was found: numbers with their range, then words, then pictures. */
export function ResultView({ order }: { order: Result }) {
  const t = useTranslations('care.result');
  const parameterName = useParameterName();
  const text = wordsBeside(order.resultText, order.values);
  const files = order.files?.length ? order.files : splitLabFileUrls(order.resultFileUrl);

  return (
    <div className="grid gap-2">
      {order.alert && (
        <p className="font-medium text-destructive">
          {t('critical', { finding: order.alert.finding })}
        </p>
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
      {order.specialistNote && (
        <p className="whitespace-pre-line text-muted-foreground">{order.specialistNote}</p>
      )}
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
