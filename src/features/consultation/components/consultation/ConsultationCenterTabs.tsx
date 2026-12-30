'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { TabVitals } from './TabVitals';
import { TabLabs } from './TabLabs';
import { TabNotes } from './TabNotes';
import { TabServices } from './TabServices';
import { TabResults } from './TabResults';
import { TabDiagnosis } from './TabDiagnosis';
import { TabPrescription } from './TabPrescription';
import { useConsultation } from './ConsultationContext';

export function ConsultationCenterTabs() {
  const t = useTranslations('emr.visit');
  const {
    item,
    medicalRecord,
    draftServices,
    setDraftServices,
    draftLabs,
    setDraftLabs,
    refreshRecord,
    isPhase2,
    canConclude,
    isVitalsLocked,
    isDiagnosisLocked,
    isPrescriptionLocked
  } = useConsultation();

  // Empty until the doctor picks a tab; the visit decides which one shows first
  const [selectedTab, setSelectedTab] = useState<string>('');

  let activeTab = selectedTab;
  if (!activeTab) {
    activeTab = isPhase2 ? 'results' : 'vitals';
  }

  const hasOrders = !!(medicalRecord?.visitServiceOrders?.length || medicalRecord?.labOrders?.length);
  const isHidden =
    (activeTab === 'results' && !hasOrders) ||
    (['diagnosis', 'prescription'].includes(activeTab) && !canConclude);
  if (isHidden) activeTab = 'vitals';

  const orderCount = (medicalRecord?.visitServiceOrders?.length || 0) + draftServices.length;
  const labCount = (medicalRecord?.labOrders?.length || 0) + draftLabs.length;

  return (
    <div className="flex flex-col overflow-hidden bg-card/50">
      {/* Tabs Header */}
      <div className="flex flex-wrap bg-card border-b border-border px-5 gap-x-5 shrink-0">
        <TabHeaderItem
          label={t('tabs.vitals')}
          isActive={activeTab === 'vitals'}
          onClick={() => setSelectedTab('vitals')}
        />
        <TabHeaderItem
          label={t('tabs.services')}
          isActive={activeTab === 'services'}
          onClick={() => setSelectedTab('services')}
          count={orderCount}
        />
        <TabHeaderItem
          label={t('tabs.labs')}
          isActive={activeTab === 'labs'}
          onClick={() => setSelectedTab('labs')}
          count={labCount}
        />
        <TabHeaderItem
          label={t('tabs.notes')}
          isActive={activeTab === 'notes'}
          onClick={() => setSelectedTab('notes')}
        />
        {hasOrders && (
          <TabHeaderItem
            label={t('tabs.results')}
            isActive={activeTab === 'results'}
            onClick={() => setSelectedTab('results')}
          />
        )}
        {canConclude && (
          <>
            <TabHeaderItem
              label={t('tabs.diagnosis')}
              isActive={activeTab === 'diagnosis'}
              onClick={() => setSelectedTab('diagnosis')}
            />
            <TabHeaderItem
              label={t('tabs.prescription')}
              isActive={activeTab === 'prescription'}
              onClick={() => setSelectedTab('prescription')}
            />
          </>
        )}
      </div>

      {/* Tabs Content */}
      <div className="flex-1 overflow-y-auto p-5 pb-10" style={{ scrollbarWidth: 'thin' }}>
        <div className={activeTab === 'vitals' ? 'block h-full min-h-0' : 'hidden'}>
          <TabVitals item={item} medicalRecord={medicalRecord} onChange={refreshRecord} isReadOnly={isVitalsLocked} />
        </div>

        {activeTab === 'services' && (
          <TabServices
            item={item}
            medicalRecord={medicalRecord}
            draftServices={draftServices}
            setDraftServices={setDraftServices}
            onChange={refreshRecord}
            isReadOnly={isVitalsLocked}
          />
        )}
        {activeTab === 'labs' && (
          <TabLabs
            item={item}
            medicalRecord={medicalRecord}
            draftLabs={draftLabs}
            setDraftLabs={setDraftLabs}
            onChange={refreshRecord}
            isReadOnly={isVitalsLocked}
          />
        )}
        {activeTab === 'notes' && (
          <TabNotes item={item} medicalRecord={medicalRecord} onChange={refreshRecord} isReadOnly={isVitalsLocked} />
        )}

        {activeTab === 'results' && (
          <TabResults item={item} medicalRecord={medicalRecord} />
        )}
        {activeTab === 'diagnosis' && (
          <TabDiagnosis item={item} medicalRecord={medicalRecord} onChange={refreshRecord} isReadOnly={isDiagnosisLocked} />
        )}
        {activeTab === 'prescription' && (
          <TabPrescription item={item} medicalRecord={medicalRecord} onChange={refreshRecord} isReadOnly={isPrescriptionLocked} />
        )}
      </div>
    </div>
  );
}

function TabHeaderItem({ label, isActive, onClick, count }: { label: string; isActive: boolean; onClick: () => void; count?: number }) {
  return (
    <div
      className={`shrink-0 py-3 text-xs cursor-pointer border-b-[3px] flex items-center gap-1.5 transition-colors -mb-px hover:text-foreground ${isActive ? 'text-primary border-primary font-medium' : 'text-muted-foreground border-transparent'
        }`}
      onClick={onClick}
    >
      {label}
      {count !== undefined && count > 0 && (
        <span className="text-xs bg-soft text-primary rounded-full px-1.5 py-0 min-w-[16px] text-center border border-primary/25">
          {count}
        </span>
      )}
    </div>
  );
}
