import { useTranslations } from 'next-intl';
import { DownloadSimpleIcon, FlaskIcon, WarningIcon } from '@phosphor-icons/react';
import { LabResultContent } from '@/features/lab/components/results/LabResultContent';
import { splitLabFileUrls } from '@/features/lab/api/lab-files';
import { LabFileButton } from '@/features/lab/components/results/LabFile';
import type { VisitLabResult } from '@/features/medical-records/types/history.types';
import { useTestName } from '@/hooks/useTestName';

function LabResultCard({ order }: { order: VisitLabResult }) {
  const t = useTranslations('emr.history.tabs');
  const testName = useTestName();
  const { isAbnormal } = order;
  const isOrderCompleted = order.status === 'COMPLETED';
  const files = splitLabFileUrls(order.resultFileUrl);

  return (
    <div 
      className={`bg-card  border rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
        isAbnormal 
          ? 'border-destructive/25 bg-destructive-soft ' 
          : 'border-border hover:border-border '
      }`}
    >
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs md:text-sm font-bold text-foreground">{testName(order)}</span>
          {isAbnormal && (
            <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-destructive-soft text-destructive">
              <WarningIcon size={14} weight="fill" />
              {t('abnormal')}
            </span>
          )}
        </div>
        
        {/* Measurements or indices */}
        {order.resultText ? (
          <div className={`p-3 rounded-xl text-xs md:text-xs font-medium leading-relaxed whitespace-pre-line ${
            isAbnormal 
              ? 'bg-destructive-soft text-destructive border border-destructive/25' 
              : 'bg-surface text-muted-ink border border-border '
          }`}>
            <LabResultContent text={order.resultText} className="!p-0 !bg-transparent" />
            {order.abnormalNote && (
              <p className="mt-2 text-xs font-semibold text-destructive">
                {t('doctorNote')}: {order.abnormalNote}
              </p>
            )}
          </div>
        ) : (
          <div className="text-xs text-muted-foreground italic">
            {t('noDetail')}
          </div>
        )}

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{t('orderCode')}: #{order.id.slice(0, 8).toUpperCase()}</span>
          <span className="w-0.5 h-2 bg-fill-strong"></span>
          <span>
            <span className={`font-bold ${isOrderCompleted ? 'text-done' : 'text-warn'}`}>
              {isOrderCompleted ? t('completed') : t('waiting')}
            </span>
          </span>
        </div>
      </div>

      {/* Actions */}
      {isOrderCompleted && files.length > 0 && (
        <div className="flex flex-wrap gap-2 shrink-0">
          {files.map((url, index) => (
            <LabFileButton
              key={url}
              url={url}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs md:text-xs font-bold text-primary bg-soft hover:bg-soft active:scale-95 transition-all shrink-0 cursor-pointer"
            >
              <DownloadSimpleIcon size={16} />
              {t('openFile')}{files.length > 1 ? ` ${index + 1}` : ''}
            </LabFileButton>
          ))}
        </div>
      )}
    </div>
  );
}

export function VisitLabsTab({ results }: { results: VisitLabResult[] }) {
  const t = useTranslations('emr.history.tabs');
  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {results.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground">
          <FlaskIcon className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
          <p className="text-xs md:text-sm font-medium">{t('noLabs')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {results.map((result) => (
            <LabResultCard key={result.id} order={result} />
          ))}
        </div>
      )}
    </div>
  );
}
