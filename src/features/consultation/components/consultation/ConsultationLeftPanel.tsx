'use client';

import { useState, useEffect } from 'react';
import type { QueueRecord } from '@/features/queue/api/queue';
import { useTranslations } from 'next-intl';
import { useConsultation } from './ConsultationContext';
import { medicalRecordsApi, type VisitHistoryItem } from '@/features/medical-records/api/medical-records';
import { QuestionIcon, WarningIcon } from '@phosphor-icons/react';
import { calcAge } from '@/lib/utils/patient.utils';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';

interface ConsultationLeftPanelProps {
  item: QueueRecord;
}

export function ConsultationLeftPanel({ item: propItem }: ConsultationLeftPanelProps) {
  const t = useTranslations('emr.visit');
  const { item: contextItem } = useConsultation();
  const item = propItem || contextItem;
  const patient = item.booking.patientProfile;

  const [history, setHistory] = useState<VisitHistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(!!patient?.id);

  useEffect(() => {
    if (!patient?.id) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoadingHistory(true);
    medicalRecordsApi.getPatientHistory(patient.id, 1, 6)
      .then((data) => {
        if (data && Array.isArray(data.items)) {
          // The visit on screen is not part of the history yet
          setHistory(data.items.filter((visit: VisitHistoryItem) => visit.bookingId !== item.bookingId).slice(0, 5));
        }
      })
      .catch((err) => console.error('Failed to load patient history', err))
      .finally(() => setLoadingHistory(false));
  }, [patient?.id, item.bookingId]);
  
  if (!patient) return null;

  const allergies = patient.allergies ? patient.allergies.split(',').map(a => a.trim()).filter(Boolean) : [];
  const chronicConditions = patient.chronicConditions ? patient.chronicConditions.split(',').map(a => a.trim()).filter(Boolean) : [];

  const consultationInvoice = item.booking.invoices?.find(inv => inv.invoiceType === 'CONSULTATION');

  return (
    <div className="bg-card border-r border-border overflow-y-auto p-4 flex flex-col gap-4">
      <PatientHeader 
        fullName={patient.fullName} 
        queuePosition={item.queuePosition} 
        gender={patient.gender} 
        dateOfBirth={patient.dateOfBirth} 
        isPreBooked={item.booking.isPreBooked} 
        bloodType={patient.bloodType}
        heightCm={patient.heightCm}
        weightKg={patient.weightKg}
      />

      <div className="-mt-2 mb-1">
        <InfoRow label={t('leftPanel.patientCode')} value={patient.patientCode} />
        <InfoRow label={t('leftPanel.phone')} value={patient.phone} />
        <InfoRow label={t('leftPanel.bookingCode')} value={item.booking.bookingCode} isBadge />
      </div>

      <Separator />

      <ClinicalAlert 
        label={t('leftPanel.clinicalWarning')} 
        title={t('leftPanel.allergyTitle')} 
        items={allergies} 
        emptyLabel={t('leftPanel.allergiesNotAsked')} 
        isWarning 
      />

      <Separator />

      <ClinicalAlert label={t('leftPanel.chronicConditions')} items={chronicConditions} emptyLabel={t('leftPanel.notRecorded')} />

      <Separator />

      <PastVisitsTimeline 
        label={t('leftPanel.visitHistory')} 
        items={history}
        loading={loadingHistory}
        emptyLabel={t('leftPanel.noHistory')} 
      />

      <Separator />

      <FeeStatus label={t('leftPanel.feeStatus')} doctorName={item.booking.doctor?.fullName} invoice={consultationInvoice} />
    </div>
  );
}

interface PatientHeaderProps {
  fullName?: string | null;
  queuePosition?: number | null;
  gender?: string | null;
  dateOfBirth?: string | Date | null;
  isPreBooked?: boolean;
  bloodType?: string | null;
  heightCm?: number | null;
  weightKg?: number | null;
}

function PatientHeader({ 
  fullName, 
  queuePosition, 
  gender, 
  dateOfBirth, 
  isPreBooked,
  bloodType,
  heightCm,
  weightKg
}: PatientHeaderProps) {
  const t = useTranslations('emr.visit');
  const age = calcAge(dateOfBirth);
  const genderLabel = gender === 'MALE' ? t('patientBanner.male') : gender === 'FEMALE' ? t('patientBanner.female') : t('patientBanner.other');
  const bookingType = isPreBooked ? t('leftPanel.bookingPre') : t('leftPanel.bookingWalkin');

  return (
    <div className="flex flex-col gap-2 mb-1 bg-surface/50 p-3.5 rounded-xl border border-border">
      <div className="flex items-center gap-3">
        <div className="w-[42px] h-[42px] rounded-full bg-soft flex items-center justify-center text-[16px] font-semibold text-primary border border-primary/25 shrink-0">
          {fullName?.split(' ').pop()?.charAt(0) || 'BN'}
        </div>
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-semibold text-[15px] text-foreground leading-tight">
              {fullName || t('leftPanel.unknownPatient')}
            </span>
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-soft text-primary border border-primary/25 shrink-0">
              {t('leftPanel.queueStt', { position: queuePosition ?? 0 })}
            </span>
          </div>
          <div className="text-xs text-muted-foreground leading-tight mt-1.5 truncate">
             {[genderLabel, age !== null && `${age} ${t('patientInfo.yearsOld')}`, bookingType].filter(Boolean).join(' · ')}
          </div>
        </div>
      </div>

      {/* Blood type, Height, Weight row */}
      {(bloodType || heightCm || weightKg) && (
        <div className="flex items-center gap-1.5 mt-1.5 pt-2 border-t border-border text-xs text-muted-ink flex-wrap">
          {bloodType && (
            <span className="bg-destructive-soft text-destructive border border-destructive/25 px-1.5 py-0.5 rounded font-bold">
              {t('leftPanel.bloodType')}: {bloodType}
            </span>
          )}
          {heightCm && (
            <span className="bg-muted text-muted-ink px-1.5 py-0.5 rounded">
              {t('leftPanel.height')}: {Number(heightCm)} cm
            </span>
          )}
          {weightKg && (
            <span className="bg-muted text-muted-ink px-1.5 py-0.5 rounded">
              {t('leftPanel.weight')}: {Number(weightKg)} kg
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value, isBadge }: { label: string; value?: string | null; isBadge?: boolean }) {
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-border last:border-b-0">
      <span className="text-muted-foreground text-xs">{label}</span>
      {isBadge ? (
        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-soft text-primary border border-primary/25 text-right">
          {value}
        </span>
      ) : (
        <span className="text-foreground text-xs font-medium text-right">{value || '—'}</span>
      )}
    </div>
  );
}

function ClinicalAlert({ 
  label, 
  title, 
  items, 
  emptyLabel, 
  isWarning 
}: { 
  label: string; 
  title?: string; 
  items: string[]; 
  emptyLabel: string; 
  isWarning?: boolean; 
}) {
  return (
    <div>
      <div className="text-xs font-medium text-muted-foreground mb-2">{label}</div>
      {items.length > 0 ? (
        isWarning ? (
          <div className="bg-destructive-soft border-2 border-destructive/25 rounded-xl p-3 text-xs text-destructive flex items-start gap-2">
            <WarningIcon size={18} weight="fill" className="shrink-0 mt-0.5" />
            <div className="min-w-0">
              {title && <div className="font-medium text-xs text-destructive mb-0.5">{title}</div>}
              <div className="font-semibold break-words">{items.join(', ')}</div>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-1">
            {items.map((item, i) => (
              <span key={i} className="text-xs px-2.5 py-1 border border-border bg-surface text-muted-ink font-medium rounded-lg shadow-sm">
                {item}
              </span>
            ))}
          </div>
        )
      ) : isWarning ? (
        <div className="flex items-center gap-2 rounded-xl border border-dashed border-warn bg-warn-soft p-3 text-xs font-medium text-warn">
          <QuestionIcon size={18} weight="fill" className="shrink-0" />
          {emptyLabel}
        </div>
      ) : (
        <div className="text-muted-foreground text-xs">{emptyLabel}</div>
      )}
    </div>
  );
}

function PastVisitsTimeline({ 
  label, 
  items, 
  loading, 
  emptyLabel 
}: { 
  label: string; 
  items: VisitHistoryItem[]; 
  loading: boolean; 
  emptyLabel: string; 
}) {
  const t = useTranslations('emr.visit');
  const formats = useFormat();
  const formatName = useDoctorName();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  if (loading) {
    return (
      <div>
        <div className="text-xs font-medium text-muted-foreground mb-2">{label}</div>
        <div className="text-muted-foreground text-xs italic animate-pulse">{t('leftPanel.historyWip')}</div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div>
        <div className="text-xs font-medium text-muted-foreground mb-2">{label}</div>
        <div className="text-muted-foreground text-xs italic">{emptyLabel}</div>
      </div>
    );
  }

  return (
    <div>
      <div className="text-xs font-medium text-muted-foreground mb-2">
        {label} ({items.length})
      </div>
      <div className="flex flex-col gap-2">
        {items.map((record, index) => {
          const isExpanded = expandedIndex === index;
          const dateStr = formats.date(record.createdAt);
          const doctorName = formatName(record.booking?.doctor?.fullName) || '-';
          const diagnosis = record.diagnosisName || record.diagnosisCode || t('timeline.noDiagnosis');
          const serviceName = record.booking?.service?.name || t('generalExam');

          return (
            <div 
              key={record.id} 
              className={`border border-border rounded-xl overflow-hidden transition-all duration-200 ${isExpanded ? 'bg-surface/50 shadow-sm border-border' : 'bg-card hover:border-border'}`}
            >
              {/* Accordion Trigger Header */}
              <button
                type="button"
                onClick={() => setExpandedIndex(isExpanded ? null : index)}
                className="w-full text-left p-2.5 flex items-center justify-between text-xs font-medium text-muted-ink hover:text-primary transition-colors focus:outline-none cursor-pointer"
              >
                <div className="flex flex-col min-w-0">
                  <span className="font-bold text-foreground text-xs">{dateStr}</span>
                  <span className="text-xs text-muted-foreground truncate mt-0.5">{serviceName}</span>
                </div>
                <span className="text-muted-foreground text-xs shrink-0 font-semibold select-none ml-2">
                  {isExpanded ? '▲' : '▼'}
                </span>
              </button>

              {/* Accordion Expandable Content */}
              {isExpanded && (
                <div className="px-2.5 pb-2.5 pt-0.5 border-t border-border text-xs text-muted-ink space-y-1.5 animate-in slide-in-from-top-1 duration-150">
                  <div>
                    <span className="font-bold text-muted-ink">{t('timeline.doctor')}:</span>{' '}
                    <span>{doctorName}</span>
                  </div>
                  <div>
                    <span className="font-bold text-muted-ink">{t('timeline.diagnosis')}:</span>{' '}
                    <span className="italic">{"\""}{diagnosis}{"\""}</span>
                  </div>
                  
                  {/* Vitals inside Past Visit */}
                  {(record.bloodPressure || record.heartRate || record.temperature) && (
                    <div className="pt-1.5 border-t border-border mt-1.5 flex flex-wrap gap-x-2 gap-y-1 text-xs">
                      {record.bloodPressure && (
                        <span className="bg-muted px-1 py-0.5 rounded text-muted-ink">
                          {t('timeline.bp')}: {record.bloodPressure} mmHg
                        </span>
                      )}
                      {record.heartRate && (
                        <span className="bg-muted px-1 py-0.5 rounded text-muted-ink">
                          {t('timeline.pulse')}: {record.heartRate} bpm
                        </span>
                      )}
                      {record.temperature && (
                        <span className="bg-muted px-1 py-0.5 rounded text-muted-ink">
                          {t('timeline.temp')}: {record.temperature}°C
                        </span>
                      )}
                    </div>
                  )}

                  {/* Prescription inside Past Visit */}
                  {record.prescription?.items && record.prescription.items.length > 0 && (
                    <div className="pt-1.5 border-t border-border mt-1.5">
                      <span className="font-bold text-muted-ink block mb-0.5">
                        {t('timeline.prescription')}:
                      </span>
                      <ul className="list-disc list-inside space-y-0.5 text-xs pl-1">
                        {record.prescription.items.map((rxItem) => (
                          <li key={rxItem.id} className="truncate">
                            <span className="font-medium text-foreground">{rxItem.medicineName}</span>{' '}
                            <span className="text-muted-foreground">({rxItem.quantity} {rxItem.unit ?? ''})</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

type VisitInvoice = NonNullable<QueueRecord['booking']['invoices']>[number];

function FeeStatus({ label, doctorName, invoice }: { label: string; doctorName?: string; invoice?: VisitInvoice }) {
  const formats = useFormat();
  const formatName = useDoctorName();
  const t = useTranslations('emr.visit');
  const fee = Number(invoice?.totalAmount ?? 0);
  const isPaid = invoice?.status === 'PAID';
  const status = !invoice
    ? t('leftPanel.feeNoInvoice')
    : fee === 0
      ? t('leftPanel.feeFree')
      : `${formats.money(fee)} · ${t(isPaid ? 'leftPanel.feePaid' : 'leftPanel.feeUnpaid')}`;
  return (
    <div>
      <div className="text-xs font-medium text-muted-foreground mb-2">{label}</div>
      <div className="flex justify-between items-center p-2.5 bg-soft border border-primary/25 rounded-xl">
        <span className="text-xs text-primary font-medium whitespace-nowrap overflow-hidden text-ellipsis mr-2">
          {formatName(doctorName)}
        </span>
        <span className="text-xs font-medium text-muted-ink whitespace-nowrap shrink-0">
          {status}
        </span>
      </div>
    </div>
  );
}

function Separator() {
  return <div className="h-[1px] bg-muted"></div>;
}
