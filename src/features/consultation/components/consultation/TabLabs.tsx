'use client';

import { useState } from 'react';
import type { QueueRecord } from '@/features/queue/api/queue';
import { type VisitResultsResponse } from '@/features/medical-records/api/medical-records';
import { labOrdersApi } from '@/features/lab/api/lab-orders';
import { useServices } from '@/features/services/hooks/useServices';
import { useTechnicians } from '@/features/lab/hooks/useTechnicians';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { TrashIcon, PlusIcon, FlaskIcon } from '@phosphor-icons/react';
import { LabResultContent } from '@/features/lab/components/results/LabResultContent';
import { useTranslations } from 'next-intl';
import type { Service } from '@/types/service';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { DraftLabOrder } from './ConsultationContext';
import { useFormat } from '@/hooks/useFormat';
import { useTestName } from '@/hooks/useTestName';

interface TabLabsProps {
  item: QueueRecord;
  medicalRecord: VisitResultsResponse | null;
  draftLabs: DraftLabOrder[];
  setDraftLabs: (val: DraftLabOrder[]) => void;
  onChange: () => void;
  isReadOnly?: boolean;
}

/** Component for rendering individual draft lab items with technician selector */
function DraftLabItem({
  draft,
  onTechnicianChange,
  onRemove,
  isReadOnly,
}: {
  draft: DraftLabOrder;
  onTechnicianChange: (serviceId: string, technicianId: string, technicianName: string) => void;
  onRemove: () => void;
  isReadOnly?: boolean;
}) {
  const formats = useFormat();
  const t = useTranslations('emr.lab');
  const { technicians, isLoading } = useTechnicians(draft.service.categoryId ?? undefined);

  return (
    <div className="flex justify-between items-start p-2.5 rounded-lg border border-dashed border-warn/25 bg-warn-soft animate-in fade-in duration-200">
      <div className="flex-1 min-w-0">
        <div className="text-xs font-medium text-warn truncate">{draft.service.name}</div>
        
        {/* Dropdown to select technician */}
        <div className="mt-1.5">
          <Select
            value={draft.assignedTechnicianId || 'unassigned'}
            onValueChange={(val) => {
              const tech = technicians.find((t) => t.id === val);
              onTechnicianChange(draft.service.id, val === 'unassigned' ? '' : val, tech?.fullName || '');
            }}
            disabled={isReadOnly}
          >
            <SelectTrigger className="h-[28px] w-auto min-w-[130px] max-w-[220px] text-xs bg-card border-warn/25 text-warn focus:ring-warn py-1 px-2.5 rounded-lg">
              <SelectValue placeholder={t('autoAssign')} />
            </SelectTrigger>
            <SelectContent position="popper" side="bottom" className="max-h-[300px]">
              <SelectItem value="unassigned" className="text-xs">
                {t('autoAssign')}
              </SelectItem>
              {isLoading ? (
                <div className="p-2 text-center text-xs text-muted-foreground">{t('loadingTechnicians')}</div>
              ) : technicians.length === 0 ? (
                <div className="p-2 text-center text-xs text-muted-foreground italic">{t('noTechnicians')}</div>
              ) : (
                technicians.map((tech) => (
                  <SelectItem key={tech.id} value={tech.id} className="text-xs">
                    {tech.fullName}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="flex items-center gap-2 shrink-0 ml-2">
        <Badge variant="outline" className="text-xs font-medium px-2 py-0.5 rounded border bg-card text-warn border-warn/25 italic">
          {t('draft')}
        </Badge>
        <span className="text-xs font-semibold text-muted-ink min-w-[60px] text-right">
          {draft.service.price !== null ? formats.money(draft.service.price) : '—'}
        </span>
        {!isReadOnly && (
          <button
            onClick={onRemove}
            className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-destructive-soft"
            title={t('discard')}
          >
            <TrashIcon size={15} />
          </button>
        )}
      </div>
    </div>
  );
}

export function TabLabs({ medicalRecord, draftLabs, setDraftLabs, onChange, isReadOnly }: TabLabsProps) {
  const formats = useFormat();
  const tl = useTranslations('emr.lab');
  const testName = useTestName();
  const tShared = useTranslations('emr.visit.shared');

  const STATUS_CONFIG = {
    PENDING: { label: tl('status.pending'), className: 'bg-warn-soft text-warn border-warn/25' },
    PAID: { label: tl('status.paid'), className: 'bg-soft text-primary border-primary/25' },
    IN_PROGRESS: { label: tl('status.inProgress'), className: 'bg-lab-soft text-lab border-lab/25' },
    COMPLETED: { label: tl('status.completed'), className: 'bg-soft text-primary border-primary/25' },
    CANCELLED: { label: tl('status.cancelled'), className: 'bg-muted text-muted-foreground border-border' },
  } as const;

  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter only services performed by lab technicians (Group 1)
  const { services: labServices, isLoading } = useServices({
    isActive: true,
    performedBy: 'TECHNICIAN',
  });

  const labs = medicalRecord?.labOrders || [];

  // Safely look up service price by ID
  const getPriceByServiceId = (serviceId: string | undefined) => {
    if (!serviceId) return null;
    return labServices.find((s) => s.id === serviceId)?.price ?? null;
  };

  const dbTotalPrice = labs.reduce((sum, lab) => {
    const price = getPriceByServiceId(lab.serviceId);
    return sum + Number(price ?? 0);
  }, 0);

  const draftTotalPrice = draftLabs.reduce((sum, lab) => sum + Number(lab.service.price ?? 0), 0);
  const totalPrice = dbTotalPrice + draftTotalPrice;

  // Avoid duplicate services (already ordered in database or currently drafted)
  const existingServiceIds = new Set([
    ...labs.map((l) => l.serviceId).filter(Boolean),
    ...draftLabs.map((l) => l.service.id)
  ]);
  const availableServices = labServices.filter((s) => !existingServiceIds.has(s.id));

  // Group available services by category
  const groupedServices = availableServices.reduce((acc, s) => {
    const catName = s.category?.name || tl('fallbackCategory');
    if (!acc[catName]) acc[catName] = [];
    acc[catName].push(s);
    return acc;
  }, {} as Record<string, Service[]>);

  const handleAdd = () => {
    if (!selectedServiceId || isReadOnly) return;
    const selectedSrv = labServices.find((s) => s.id === selectedServiceId);
    if (!selectedSrv) return;

    setDraftLabs([
      ...draftLabs,
      {
        service: selectedSrv,
        assignedTechnicianId: undefined,
        assignedTechnicianName: undefined,
      },
    ]);
    setSelectedServiceId('');
  };

  const handleTechnicianChange = (serviceId: string, technicianId: string, technicianName: string) => {
    if (isReadOnly) return;
    setDraftLabs(
      draftLabs.map((d) =>
        d.service.id === serviceId
          ? {
              ...d,
              assignedTechnicianId: technicianId || undefined,
              assignedTechnicianName: technicianName || undefined,
            }
          : d
      )
    );
  };

  const handleRemove = async (orderId: string) => {
    if (isReadOnly) return;
    try {
      setIsSubmitting(true);
      await labOrdersApi.deleteOrder(orderId);
      toast.success(tl('toasts.deleteSuccess'));
      onChange();
    } catch (error) {
      void error;
      toast.error(tl('toasts.deleteError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-5 animate-in fade-in duration-300">
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <FlaskIcon size={14} className="text-warn" />
          <div className="text-xs font-medium text-foreground">{tl('listTitleShort')}</div>
          {isReadOnly && (
            <Badge variant="outline" className="text-xs bg-warn-soft text-warn hover:bg-warn-soft px-2 py-0.5 rounded-full font-bold ml-2 border-warn/25">
              {tShared('readOnly')}
            </Badge>
          )}
          <span className="text-xs text-muted-foreground ml-auto">{tl('group1')}</span>
        </div>

        <div className="text-xs bg-warn-soft text-warn border border-warn/25 rounded-md p-2 mb-4">
          {tl('paymentReminder')}
        </div>

        <div className="flex flex-col gap-2 mb-4">
          {labs.length === 0 && draftLabs.length === 0 ? (
            <div className="text-center p-4 text-xs text-muted-foreground italic">
              {tl('emptyList')}
            </div>
          ) : (
            <>
              {labs.map((lab) => {
                const statusCfg = STATUS_CONFIG[lab.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.PENDING;
                const price = getPriceByServiceId(lab.serviceId);
                const isCompleted = lab.status === 'COMPLETED';
                const isAbnormal = lab.result?.isAbnormal;

                return (
                  <div
                    key={lab.id}
                    className={`flex justify-between items-start p-2.5 rounded-lg border transition-all duration-200 ${isAbnormal
                      ? 'bg-warn-soft border-warn/25'
                      : isCompleted
                        ? 'bg-soft border-primary/25'
                        : 'bg-surface/50 border-border'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium text-foreground truncate">{testName(lab)}</div>
                      {isCompleted && lab.result?.resultText && (
                        <div className="mt-2">
                          <LabResultContent
                            text={lab.result.resultText}
                            fileUrls={lab.result.resultFileUrl}
                            className="!p-2 !bg-card/50"
                          />
                        </div>
                      )}
                      
                      {/* Show performing technician if assigned */}
                      <div className="mt-1 flex items-center gap-1.5 text-xs">
                        {lab.assignedTechnician ? (
                          <span className="text-primary font-medium bg-soft border border-primary/25 px-1.5 py-0.5 rounded">
                            {tl('technician')}: {lab.assignedTechnician.fullName}
                          </span>
                        ) : (
                          <span className="text-muted-foreground italic bg-surface border border-border px-1.5 py-0.5 rounded">
                            {tl('autoAssign')}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      <Badge variant="outline" className={`text-xs font-medium px-2 py-0.5 rounded border ${statusCfg.className}`}>
                        {statusCfg.label}
                      </Badge>
                      <span className="text-xs font-semibold text-muted-ink min-w-[60px] text-right">
                        {price !== null ? formats.money(price) : '—'}
                      </span>
                      {!isReadOnly && (
                        <button
                          onClick={() => handleRemove(lab.id)}
                          disabled={isSubmitting || lab.status !== 'PENDING'}
                          className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-destructive-soft disabled:opacity-30 disabled:cursor-not-allowed"
                          title={lab.status !== 'PENDING' ? tl('cantDelete') : tl('deleteAction')}
                        >
                          <TrashIcon size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {draftLabs.map((draft) => (
                <DraftLabItem
                  key={draft.service.id}
                  draft={draft}
                  onTechnicianChange={handleTechnicianChange}
                  onRemove={() => setDraftLabs(draftLabs.filter(l => l.service.id !== draft.service.id))}
                  isReadOnly={isReadOnly}
                />
              ))}
            </>
          )}
        </div>

        {!isReadOnly && (
          <div className="flex gap-2">
            <Select
              value={selectedServiceId}
              onValueChange={setSelectedServiceId}
              disabled={isLoading || isSubmitting || isReadOnly}
            >
              <SelectTrigger className="flex-1 text-xs bg-card h-[38px] border-border">
                <SelectValue placeholder={tl('selectService')} />
              </SelectTrigger>
              <SelectContent position="popper" side="bottom" className="max-h-[500px]">
                {Object.entries(groupedServices).map(([categoryName, servicesList]) => (
                  <SelectGroup key={categoryName}>
                    <SelectLabel className="font-medium text-muted-foreground text-xs px-2 py-1 bg-surface sticky top-0">
                      {categoryName}
                    </SelectLabel>
                    {servicesList.map((s) => (
                      <SelectItem key={s.id} value={s.id} className="text-xs px-4">
                        {s.name}: {formats.money(s.price ?? 0)}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))}
              </SelectContent>
            </Select>
            <Button
              onClick={handleAdd}
              disabled={!selectedServiceId || isSubmitting || isReadOnly}
              className="bg-primary hover:bg-primary/90 text-primary-foreground h-[38px] px-4 rounded-md text-xs"
            >
              <PlusIcon size={14} className="mr-1" />
              {tl('add')}
            </Button>
          </div>
        )}

        {(labs.length > 0 || draftLabs.length > 0) && (
          <div className="flex justify-between items-center mt-4 pt-3 border-t border-border">
            <span className="text-xs text-muted-foreground">{labs.length + draftLabs.length} {tl('countUnit')}</span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">{tl('totalFee')}</span>
              <span className="text-[15px] font-semibold text-primary">{formats.money(totalPrice)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
