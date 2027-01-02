import type { PaperKind } from '../api/me';
import type { MyVisitDetail } from '../api/types';

/** What there is to print of a signed visit. */
export const papersOf = ({ record, prescription }: Pick<MyVisitDetail, 'record' | 'prescription'>): PaperKind[] =>
  record
    ? [
        'RECORD',
        ...(prescription?.items.length ? ['PRESCRIPTION' as const] : []),
        'SUMMARY',
        ...(record.hasTransferLetter ? ['TRANSFER' as const] : []),
      ]
    : [];
