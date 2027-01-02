'use client';

import { useTranslations } from 'next-intl';
import { Notice } from '@/components/core/Notice';
import { Button } from '@/components/core/Button';
import type { RecordDraft } from '../../hooks/useRecordDraft';

const textOf = (value: unknown) =>
  typeof value === 'string' ? value : value ? JSON.stringify(value) : '';

/** Saved, saving, or what went wrong with it. */
export function DraftStatusLine({
  draft: { status, conflict, resolve, flush },
}: {
  draft: RecordDraft;
}) {
  const t = useTranslations('consult');
  if (conflict) {
    const theirs = conflict.latest.medicalRecord;
    return (
      <Notice
        tone="danger"
        isAlert
        title={t('draft.conflict', {
          fields: conflict.fields.map((field) => t(`fields.${field}`)).join(', '),
        })}
        action={
          <span className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => resolve('theirs')}>
              {t('draft.theirs')}
            </Button>
            <Button size="sm" onClick={() => resolve('mine')}>
              {t('draft.mine')}
            </Button>
          </span>
        }
      >
        {theirs &&
          t('draft.conflictText', {
            text: conflict.fields.map((field) => textOf(theirs[field])).join('. '),
          })}
      </Notice>
    );
  }
  if (status === 'failed') {
    return (
      <Notice
        tone="danger"
        isAlert
        title={t('draft.failed')}
        action={
          <Button size="sm" variant="secondary" onClick={() => void flush()}>
            {t('draft.retry')}
          </Button>
        }
      />
    );
  }
  return (
    <p role="status" className="text-sm text-muted-foreground">
      {t(`draft.${status === 'conflict' ? 'dirty' : status}`)}
    </p>
  );
}
