'use client';

import { useTranslations } from 'next-intl';
import { ReferenceRange } from '@/components/clinic/ReferenceRange';
import { Notice } from '@/components/core/Notice';
import { wordsBeside } from '@/features/lab/utils/result-summary';
import { ResultFiles } from '@/features/visits/components/ResultFiles';
import { useFormat } from '@/hooks/useFormat';
import { useParameterName } from '@/hooks/useParameterName';
import type { MyResult } from '../api/types';

const numberOf = (value: number | string | null) => (value === null ? undefined : Number(value));

/** One test: numbers with their range and the value before, then what the doctor says about it. */
export function ResultCard({ result, footer }: { result: MyResult; footer?: React.ReactNode }) {
  const t = useTranslations('portalRecords.result');
  const format = useFormat();
  const parameterName = useParameterName();
  const { serviceName, isWithheld, explanation, resultText, files, values, approvedAt } = result;

  const words = wordsBeside(resultText, values);

  return (
    <article className="grid gap-2">
      <div>
        <h3 className="font-semibold">{serviceName}</h3>
        {approvedAt && (
          <p className="text-sm text-muted-foreground">
            {t('approved', { date: format.date(approvedAt) })}
          </p>
        )}
      </div>
      {isWithheld ? (
        <Notice tone="warn" title={t('withheld')}>
          {t('withheldText')}
        </Notice>
      ) : (
        <>
          {values.length > 0 && (
            <div className="divide-y divide-border">
              {values.map((value) => (
                <div key={value.code}>
                  <ReferenceRange
                    name={parameterName(value)}
                    value={Number(value.value)}
                    unit={value.unit ?? undefined}
                    low={numberOf(value.low)}
                    high={numberOf(value.high)}
                  />
                  {value.previous !== null && (
                    <p className="-mt-1 pb-2 text-sm text-muted-foreground">
                      {t('previous', {
                        value: format.number(Number(value.previous)),
                        unit: value.unit ?? '',
                      })}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
          {words && <p className="whitespace-pre-line">{words}</p>}
          <ResultFiles urls={files} />
          {explanation && (
            <p className="rounded-xl bg-soft px-3.5 py-2.5 text-primary">
              <span className="block text-sm font-semibold">{t('explanation')}</span>
              {explanation}
            </p>
          )}
        </>
      )}
      {footer}
    </article>
  );
}
