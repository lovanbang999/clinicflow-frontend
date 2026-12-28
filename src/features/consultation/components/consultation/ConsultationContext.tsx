'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { QueueRecord } from '@/features/queue/api/queue';
import { medicalRecordsApi, VisitResultsResponse } from '@/features/medical-records/api/medical-records';
import { labOrdersApi } from '@/features/lab/api/lab-orders';
import { useLabOrderSocket } from '@/features/lab/hooks/useLabOrderSocket';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import type { Service } from '@/types/service';

export interface DraftServiceOrder {
  service: Service;
  performedBy?: string;
}

export interface DraftLabOrder {
  service: Service;
  assignedTechnicianId?: string;
  assignedTechnicianName?: string;
}

interface ConsultationContextType {
  item: QueueRecord;
  medicalRecord: VisitResultsResponse | null;
  draftServices: DraftServiceOrder[];
  draftLabs: DraftLabOrder[];
  isSaving: boolean;
  isLoading: boolean;
  isPhase2: boolean;
  isVitalsLocked: boolean;
  isDiagnosisLocked: boolean;
  isPrescriptionLocked: boolean;
  
  setDraftServices: React.Dispatch<React.SetStateAction<DraftServiceOrder[]>>;
  setDraftLabs: React.Dispatch<React.SetStateAction<DraftLabOrder[]>>;
  refreshRecord: () => void;
  finalize: (onExit: () => void, onSuccess: () => void) => Promise<void>;
}

const ConsultationContext = createContext<ConsultationContextType | null>(null);

export function ConsultationProvider({ 
  children, 
  item 
}: { 
  children: React.ReactNode; 
  item: QueueRecord;
}) {
  const t = useTranslations('emr.visit');
  const [medicalRecord, setMedicalRecord] = useState<VisitResultsResponse | null>(null);
  const [draftServices, setDraftServices] = useState<DraftServiceOrder[]>([]);
  const [draftLabs, setDraftLabs] = useState<DraftLabOrder[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const { joinBookingLabRoom, leaveBookingLabRoom, onLabResultCompleted } = useLabOrderSocket();
  const fetchRecord = useCallback(async (quiet = false) => {
    try {
      if (!quiet) setIsLoading(true);
      const res = await medicalRecordsApi.getVisitResults(item.bookingId);
      setMedicalRecord(res);
    } catch (error) {
      void error;
      if (!quiet) toast.error(t('messages.fetchError'));
    } finally {
      if (!quiet) setIsLoading(false);
    }
  }, [item.bookingId, t]);

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRecord();
  }, [fetchRecord]);

  // Real-time updates for lab results
  useEffect(() => {
    if (!item.bookingId) return;

    joinBookingLabRoom(item.bookingId);
    
    const unsubscribe = onLabResultCompleted((payload) => {
      toast.info(`${t('tabs.labs')}: ${payload.testName} ${t('messages.resultReady', { defaultMessage: 'đã có kết quả' })}`);
      fetchRecord(true);
    });

    return () => {
      leaveBookingLabRoom(item.bookingId);
      if (unsubscribe) unsubscribe();
    };
  }, [item.bookingId, joinBookingLabRoom, leaveBookingLabRoom, onLabResultCompleted, fetchRecord, t]);

  const isPhase2 = !!medicalRecord && ['RESULTS_READY', 'DIAGNOSED', 'PRESCRIBED', 'COMPLETED'].includes(medicalRecord.visitStep || '');
  const isVitalsLocked = !!medicalRecord && !['STARTED', 'SYMPTOMS_TAKEN'].includes(medicalRecord.visitStep || '');
  const isDiagnosisLocked = !!medicalRecord && ['COMPLETED'].includes(medicalRecord.visitStep || '');
  const isPrescriptionLocked = !!medicalRecord && ['COMPLETED'].includes(medicalRecord.visitStep || '');

  const finalize = useCallback(async (onExit: () => void, onSuccess: () => void) => {
    const isAlreadyFinalized = medicalRecord?.visitStep === 'PRESCRIBED' || medicalRecord?.visitStep === 'COMPLETED';
    
    if (isAlreadyFinalized) {
      onSuccess();
      return;
    }

    if (draftServices.length > 0 || draftLabs.length > 0) {
      setIsSaving(true);
      try {
        if (draftServices.length > 0) {
          await medicalRecordsApi.orderServices(item.bookingId, {
            items: draftServices.map(s => ({
              serviceId: s.service.id,
              performedBy: s.performedBy || undefined
            }))
          });
        }
        if (draftLabs.length > 0) {
          for (const lab of draftLabs) {
            await labOrdersApi.createOrder({
              bookingId: item.bookingId,
              testName: lab.service.name,
              serviceId: lab.service.id,
              assignedTechnicianId: lab.assignedTechnicianId,
            });
          }
        }
        toast.success(t('messages.orderSuccess'));
        setDraftServices([]);
        setDraftLabs([]);
        onExit();
      } catch (error) {
        void error;
        toast.error(t('messages.orderError'));
      } finally {
        setIsSaving(false);
      }
    }
  }, [item.bookingId, medicalRecord?.visitStep, draftServices, draftLabs, t]);

  const value = {
    item,
    medicalRecord,
    draftServices,
    draftLabs,
    isSaving,
    isLoading,
    isPhase2,
    isVitalsLocked,
    isDiagnosisLocked,
    isPrescriptionLocked,
    setDraftServices,
    setDraftLabs,
    refreshRecord: fetchRecord,
    finalize,
  };

  return (
    <ConsultationContext.Provider value={value}>
      {children}
    </ConsultationContext.Provider>
  );
}

export function useConsultation() {
  const context = useContext(ConsultationContext);
  if (!context) {
    throw new Error('useConsultation must be used within a ConsultationProvider');
  }
  return context;
}
