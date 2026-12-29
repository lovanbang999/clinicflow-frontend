'use client';

import { useState } from 'react';
import type { QueueRecord } from '@/features/queue/api/queue';
import { medicalRecordsApi, type VisitResultsResponse } from '@/features/medical-records/api/medical-records';
import { useServices } from '@/features/services/hooks/useServices';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { TrashIcon, PlusIcon, StethoscopeIcon } from '@phosphor-icons/react';
import { LabResultContent } from '@/features/lab/components/results/LabResultContent';
import { useTranslations } from 'next-intl';
import type { DraftServiceOrder } from '../DoctorConsultationView';
import { UserIcon } from '@phosphor-icons/react';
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
import { useFormat } from '@/hooks/useFormat';
import { useDoctorName } from '@/hooks/useDoctorName';

interface TabServicesProps {
  item: QueueRecord;
  medicalRecord: VisitResultsResponse | null;
  draftServices: DraftServiceOrder[];
  setDraftServices: (val: DraftServiceOrder[]) => void;
  onChange: () => void;
  isReadOnly?: boolean;
}

export function TabServices({ item, medicalRecord, draftServices, setDraftServices, onChange, isReadOnly }: TabServicesProps) {
  const doctorName = useDoctorName();
  const formats = useFormat();
  const t = useTranslations('emr.visit.servicesTab');
  const tShared = useTranslations('emr.visit.shared');
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const STATUS_CONFIG = {
    PENDING: { label: t('statuses.pendingPayment'), className: 'bg-warn-soft text-warn border-warn/25' },
    PAID: { label: t('statuses.paid'), className: 'bg-soft text-primary border-primary/25' },
    IN_PROGRESS: { label: t('statuses.inProgress'), className: 'bg-lab-soft text-lab border-lab/25' },
    COMPLETED: { label: t('statuses.completed'), className: 'bg-done-soft text-done border-done/25' },
    CANCELLED: { label: t('statuses.cancelled'), className: 'bg-muted text-muted-foreground border-border' },
  } as const;

  // Filter only services performed by specialist DOCTORs (Group 2)
  const { services: specialistServices, isLoading } = useServices({
    isActive: true,
    performedBy: 'DOCTOR',
  });

  const orders = medicalRecord?.visitServiceOrders || [];
  const dbTotalPrice = orders.reduce((sum, order) => sum + Number(order.service?.price ?? 0), 0);
  const draftTotalPrice = draftServices.reduce((sum, d) => sum + Number(d.service.price ?? 0), 0);
  const totalPrice = dbTotalPrice + draftTotalPrice;

  // Avoid duplicate services (already ordered in database or currently drafted)
  const existingServiceIds = new Set([
    ...orders.map((o) => o.serviceId),
    ...draftServices.map((d) => d.service.id)
  ]);
  const availableServices = specialistServices.filter((s) => !existingServiceIds.has(s.id));

  // Group available services by category
  const groupedServices = availableServices.reduce((acc, s) => {
    const catName = s.category?.name || t('fallbackCategory');
    if (!acc[catName]) acc[catName] = [];
    acc[catName].push(s);
    return acc;
  }, {} as Record<string, typeof specialistServices>);

  const handleAdd = () => {
    if (!selectedServiceId || isReadOnly) return;
    const serviceToAdd = specialistServices.find((s) => s.id === selectedServiceId);
    if (!serviceToAdd) return;

    // Pre-select the first eligible performing doctor if available
    const defaultDoctorId = serviceToAdd.doctorServices?.[0]?.doctorProfile?.user?.id;

    setDraftServices([...draftServices, {
      service: serviceToAdd,
      performedBy: defaultDoctorId
    }]);
    setSelectedServiceId('');
  };

  const handleDoctorChange = (serviceId: string, doctorId: string) => {
    if (isReadOnly) return;
    setDraftServices(draftServices.map(d =>
      d.service.id === serviceId ? { ...d, performedBy: doctorId } : d
    ));
  };

  const handleRemove = async (orderId: string) => {
    if (isReadOnly) return;
    try {
      setIsSubmitting(true);
      await medicalRecordsApi.removeServiceOrder(item.bookingId, orderId);
      toast.success(t('messages.removeSuccess'));
      onChange();
    } catch (error) {
      void error;
      toast.error(t('messages.removeError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-5 animate-in fade-in duration-300">
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <StethoscopeIcon size={14} className="text-primary" />
          <div className="text-xs font-medium text-foreground">{t('title')}</div>
          {isReadOnly && (
            <Badge variant="outline" className="text-xs bg-warn-soft text-warn hover:bg-warn-soft px-2 py-0.5 rounded-full font-bold ml-2 border-warn/25">
              {tShared('readOnly')}
            </Badge>
          )}
          <span className="text-xs text-muted-foreground ml-auto">{t('group2')}</span>
        </div>

        <div className="text-xs bg-soft text-primary border border-primary/25 rounded-md p-2 mb-4">
          {t('description')}
        </div>

        <div className="flex flex-col gap-2 mb-4">
          {orders.length === 0 && draftServices.length === 0 ? (
            <div className="text-center p-4 text-xs text-muted-foreground italic">
              {t('emptyList')}
            </div>
          ) : (
            <>
              {orders.map((order) => {
                const statusCfg = STATUS_CONFIG[order.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.PENDING;
                const isCompleted = order.status === 'COMPLETED';
                return (
                  <div
                    key={order.id}
                    className={`flex justify-between items-center p-2.5 rounded-lg border ${isCompleted ? 'bg-done-soft border-done/25' : 'bg-surface border-border'}`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium text-foreground truncate">{order.service.name}</div>
                      {isCompleted && order.resultText && (
                        <div className="mt-2">
                          <LabResultContent
                            text={order.resultText}
                            fileUrls={order.resultFileUrl}
                            className="!p-2 !bg-card/50"
                          />
                        </div>
                      )}
                      {(() => {
                        const originalService = specialistServices?.find(s => s.id === order.serviceId);
                        if (originalService?.doctorServices && originalService.doctorServices.length > 0) {
                          return (
                            <div className="text-xs text-muted-foreground truncate mt-0.5">
                              {t('performedBy')} {originalService.doctorServices.map(ds => doctorName(ds.doctorProfile.user.fullName)).join(', ')}
                            </div>
                          );
                        }
                        return null;
                      })()}
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      <Badge variant="outline" className={`text-xs font-medium px-2 py-0.5 rounded border ${statusCfg.className}`}>
                        {statusCfg.label}
                      </Badge>
                      <span className="text-xs font-semibold text-muted-ink min-w-[60px] text-right">
                        {formats.money(order.service.price ?? 0)}
                      </span>
                      {!isReadOnly && (
                        <button
                          onClick={() => handleRemove(order.id)}
                          disabled={isSubmitting || order.status !== 'PENDING'}
                          className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-destructive-soft disabled:opacity-30 disabled:cursor-not-allowed"
                          title={order.status !== 'PENDING' ? t('cantRemove') : t('removeOrder')}
                        >
                          <TrashIcon size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {draftServices.map((draft) => (
                <div
                  key={draft.service.id}
                  className="flex justify-between items-center p-2.5 rounded-lg border border-dashed border-primary/25 bg-soft"
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium text-primary truncate">{draft.service.name}</div>

                    <div className="mt-1.5 flex items-center gap-2">
                      <UserIcon size={12} className="text-primary" />
                      <Select
                        value={draft.performedBy || 'unassigned'}
                        onValueChange={(val) => handleDoctorChange(draft.service.id, val === 'unassigned' ? '' : val)}
                        disabled={isReadOnly}
                      >
                        <SelectTrigger className="h-[28px] w-auto max-w-[200px] text-xs bg-card border-primary/25 text-primary focus:ring-primary py-1 px-2.5">
                          <SelectValue placeholder={t('selectDoctor')} />
                        </SelectTrigger>
                        <SelectContent position="popper" side="bottom" className="max-h-[500px]">
                          <SelectItem value="unassigned" className="text-xs">
                            {t('selectDoctor')}
                          </SelectItem>
                          {draft.service.doctorServices?.map((ds, idx) => {
                            const docId = ds.doctorProfile.user.id;
                            return (
                              <SelectItem key={docId || idx} value={docId} className="text-xs">
                                {doctorName(ds.doctorProfile.user.fullName)}
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    <Badge variant="outline" className="text-xs font-medium px-2 py-0.5 rounded border bg-card text-primary border-primary/25 italic">
                      {t('draft')}
                    </Badge>
                    <span className="text-xs font-semibold text-muted-ink min-w-[60px] text-right">
                      {formats.money(draft.service.price ?? 0)}
                    </span>
                    {!isReadOnly && (
                      <button
                        onClick={() => setDraftServices(draftServices.filter(d => d.service.id !== draft.service.id))}
                        className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-destructive-soft"
                        title={t('discard')}
                      >
                        <TrashIcon size={15} />
                      </button>
                    )}
                  </div>
                </div>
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
                <SelectValue placeholder={t('placeholder')} />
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
              {t('addBtn')}
            </Button>
          </div>
        )}

        {(orders.length > 0 || draftServices.length > 0) && (
          <div className="flex justify-between items-center mt-4 pt-3 border-t border-border">
            <span className="text-xs text-muted-foreground">{orders.length + draftServices.length} {t('totalOrders')}</span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">{t('totalPrice')}</span>
              <span className="text-[15px] font-semibold text-primary">{formats.money(totalPrice)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
