import { useTranslations } from 'next-intl';
import { DownloadSimpleIcon, FlaskIcon, WarningIcon } from '@phosphor-icons/react';
import { LabResultContent } from '@/features/lab/components/results/LabResultContent';
import { splitLabFileUrls } from '@/features/lab/api/lab-files';
import { LabFileButton } from '@/features/lab/components/results/LabFile';
import type { VisitLabResult } from '@/features/medical-records/types/history.types';

function LabResultCard({ order }: { order: VisitLabResult }) {
  const t = useTranslations('emr.history.tabs');
  const { isAbnormal } = order;
  const isOrderCompleted = order.status === 'COMPLETED';
  const files = splitLabFileUrls(order.resultFileUrl);

  return (
    <div 
      className={`bg-white dark:bg-slate-900 border rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
        isAbnormal 
          ? 'border-red-200 dark:border-red-950 bg-red-500/[0.02] dark:bg-red-900/[0.02]' 
          : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700'
      }`}
    >
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs md:text-sm font-bold text-slate-800 dark:text-white">{order.testName}</span>
          {isAbnormal && (
            <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[13px] font-semibold bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400">
              <WarningIcon size={14} weight="fill" />
              {t('abnormal')}
            </span>
          )}
        </div>
        
        {/* Measurements or indices */}
        {order.resultText ? (
          <div className={`p-3 rounded-xl text-xs md:text-[13px] font-medium leading-relaxed whitespace-pre-line ${
            isAbnormal 
              ? 'bg-red-500/5 text-red-650 dark:text-red-400 border border-red-500/10' 
              : 'bg-slate-50 dark:bg-slate-955 text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-900'
          }`}>
            <LabResultContent text={order.resultText} className="!p-0 !bg-transparent" />
            {order.abnormalNote && (
              <p className="mt-2 text-[13px] font-semibold text-red-700 dark:text-red-400">
                {t('doctorNote')}: {order.abnormalNote}
              </p>
            )}
          </div>
        ) : (
          <div className="text-xs text-slate-400 italic">
            {t('noDetail')}
          </div>
        )}

        <div className="flex items-center gap-2 text-[13px] text-slate-500">
          <span>{t('orderCode')}: #{order.id.slice(0, 8).toUpperCase()}</span>
          <span className="w-0.5 h-2 bg-slate-200 dark:bg-slate-800"></span>
          <span>
            <span className={`font-bold ${isOrderCompleted ? 'text-emerald-700' : 'text-amber-700'}`}>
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
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-[11px] md:text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/20 hover:bg-blue-100 dark:hover:bg-blue-950/40 active:scale-95 transition-all shrink-0 cursor-pointer"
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
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-8 text-center text-slate-450 dark:text-slate-550">
          <FlaskIcon className="w-8 h-8 mx-auto mb-2 text-slate-350" />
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
