'use client';

import type { QueueRecord } from '@/features/queue/api/queue';
import { type VisitResultsResponse } from '@/features/medical-records/api/medical-records';
import { useTranslations } from 'next-intl';
import { LabResultContent } from '@/features/lab/components/results/LabResultContent';
import { ClockIcon, WarningIcon } from '@phosphor-icons/react';
import { useTestName } from '@/hooks/useTestName';

interface TabResultsProps {
  item: QueueRecord;
  medicalRecord: VisitResultsResponse | null;
}

export function TabResults({ medicalRecord }: TabResultsProps) {
  const t = useTranslations('emr.visit');
  const testName = useTestName();
  const tr = useTranslations('emr.visit.resultsTab');
  const services = medicalRecord?.visitServiceOrders || [];
  const labs = medicalRecord?.labOrders || [];

  const allItems = [
    ...services.map(s => ({
      id: s.id,
      name: s.service?.name,
      type: t('rightPanel.services'),
      status: s.status,
      resultText: s.resultText,
      resultFileUrl: s.resultFileUrl,
      isAbnormal: s.isAbnormal,
      abnormalNote: s.abnormalNote
    })),
    ...labs.map(l => ({
      id: l.id,
      name: testName(l),
      type: t('rightPanel.labs'),
      status: l.status,
      resultText: l.result?.resultText,
      resultFileUrl: l.result?.resultFileUrl,
      isAbnormal: l.result?.isAbnormal,
      abnormalNote: l.result?.abnormalNote
    }))
  ];

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-300">
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
          <div className="text-xs font-medium text-foreground">{t('tabs.results')}</div>
        </div>
        
        {allItems.length === 0 ? (
          <div className="text-center p-4 text-xs text-muted-foreground italic">
            {tr('emptyList')}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {allItems.map(item => {
              const isCompleted = item.status === 'COMPLETED';
              
              return (
                <div 
                  key={item.id} 
                  className={`flex flex-col rounded-xl border transition-all duration-200 ${
                    item.isAbnormal 
                      ? 'bg-warn-soft border-warn/25 shadow-sm' 
                      : isCompleted 
                        ? 'bg-card border-border hover:border-primary/25 shadow-sm' 
                        : 'bg-surface/50 border-border opacity-80'
                  }`}
                >
                  {/* Card Header */}
                  <div className="p-5 flex justify-between items-start gap-3 border-b border-border bg-surface/30 rounded-t-xl">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`w-2 h-2 rounded-full ${
                          isCompleted ? 'bg-primary animate-pulse' : 'bg-warn'
                        }`} />
                        <div className="text-sm font-bold text-foreground truncate">{item.name}</div>
                      </div>
                      <div className="text-xs font-medium text-muted-foreground">{item.type}</div>
                    </div>
                    
                    <div className={`px-2 py-1 rounded-full text-xs font-bold uppercase tracking-tighter shrink-0 border ${
                      isCompleted 
                        ? 'bg-soft text-primary border-primary/25' 
                        : 'bg-warn-soft text-warn border-warn/25'
                    }`}>
                      {isCompleted ? tr('statusReady') : tr('statusPending')}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col gap-4">
                    {isCompleted ? (
                      <div className="animate-in fade-in slide-in-from-top-1 duration-500">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-medium text-muted-foreground">{tr('resultLabel')}</span>
                        </div>
                        
                        <LabResultContent 
                          text={item.resultText || ''} 
                          fileUrls={item.resultFileUrl}
                          noDetailDesc="—" 
                        />
                        
                        {item.isAbnormal && (
                          <div className="mt-3 p-2.5 bg-warn-soft border border-warn/25 rounded-lg text-warn text-xs">
                            <span className="font-bold flex items-center gap-1 mb-1">
                              <WarningIcon size={14} weight="fill" /> {tr('abnormalLabel')}
                            </span> 
                            {item.abnormalNote && <p className="leading-relaxed">{item.abnormalNote}</p>}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-2">
                          <ClockIcon size={20} className="text-muted-foreground animate-spin-slow" />
                        </div>
                        <p className="text-xs italic">{tr('statusPending')}...</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
