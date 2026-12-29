'use client';

import { useTranslations } from 'next-intl';
import { type VisitResultsResponse } from '@/features/medical-records/api/medical-records';
import Image from 'next/image';
import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';
import { BRAND_NAME } from '@/lib/seo/site';
import { useClinicProfile } from '@/features/settings/hooks/useClinicProfile';
import { useDoctorName } from '@/hooks/useDoctorName';
import { LabResultContent } from '@/features/lab/components/results/LabResultContent';
import { useFormat } from '@/hooks/useFormat';
import { useMedicineUse } from '@/features/medical-records/hooks/useMedicineUse';
import { useRecordedTexts } from '@/features/lab/hooks/useRecordedTexts';
import { PrintSheet } from '@/components/clinic/PrintSheet';

interface MedicalReportProps {
  record: VisitResultsResponse;
}

interface LabResultItem {
  name: string;
  value: string;
  unit: string;
  reference: string;
}

interface LabResultJson {
  results: LabResultItem[];
  device?: string;
  generalComment?: string;
}

export function MedicalReport({ record }: MedicalReportProps) {
  const formats = useFormat();
  const clinic = useClinicProfile();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const handle = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(handle);
  }, []);

  const t = useTranslations('emr.visit.summary');
  const commonT = useTranslations('emr.visit');
  const doctorName = useDoctorName();
  const medicineUse = useMedicineUse();
  const tGender = useTranslations('domain.gender');
  const { show } = useRecordedTexts();

  if (!mounted) return null;

  const labOrders = record.labOrders ?? [];
  const visitServiceOrders = record.visitServiceOrders ?? [];
  const prescriptionItems = record.prescription?.items ?? [];
  const patient = record.booking?.patientProfile;
  const doctor = record.booking?.doctor;

  const renderLabResultContent = (resultText: string) => {
    try {
      if (!resultText.trim().startsWith('{')) {
        return <p className="text-sm text-foreground font-medium leading-relaxed">{resultText}</p>;
      }

      const parsed = JSON.parse(resultText) as Record<string, unknown>;

      // ── Standard lab format: { results: [{name, value, unit, reference}] } ──
      if (parsed.results && Array.isArray(parsed.results)) {
        const data = parsed as unknown as LabResultJson;
        return (
          <div className="space-y-3">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-input">
                  <th className="py-1 text-left font-bold text-muted-foreground w-[45%]">{t('print.indicator')}</th>
                  <th className="py-1 text-center font-bold text-muted-foreground w-[20%]">{t('print.value')}</th>
                  <th className="py-1 text-center font-bold text-muted-foreground w-[15%]">{t('print.unit')}</th>
                  <th className="py-1 text-right font-bold text-muted-foreground w-[20%]">{t('print.reference')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.results.map((item, idx) => (
                  <tr key={idx} className="hover:bg-surface/50">
                    <td className="py-1.5 text-foreground font-bold">{show(item.name)}</td>
                    <td className="py-1.5 text-center text-foreground font-bold">{item.value}</td>
                    <td className="py-1.5 text-center text-muted-ink">{item.unit}</td>
                    <td className="py-1.5 text-right text-muted-foreground font-medium">{item.reference}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(data.device || data.generalComment) && (
              <div className="pt-2 border-t border-dashed border-border flex justify-between items-center text-xs italic text-muted-foreground">
                {data.device && <span>{t('print.device')}: {data.device}</span>}
                {data.generalComment && <span>{t('print.comment')}: {data.generalComment}</span>}
              </div>
            )}
          </div>
        );
      }

      // ── Spirometry / Pulmonary Function Test ──
      // Detects by presence of fvc, fev1, or goldStage keys
      if ('fvc' in parsed || 'fev1' in parsed || 'goldStage' in parsed) {
        type SpiroVal = { value?: number; percent?: number } | number | null | undefined;
        const s = parsed as {
          preBronchodilator?: boolean;
          quality?: string;
          fvc?: SpiroVal;
          fev1?: SpiroVal;
          fev1FvcRatio?: number;
          pef?: SpiroVal;
          fef2575?: SpiroVal;
          mvv?: SpiroVal;
          goldStage?: string;
          description?: string;
          conclusion?: string;
        };

        const fmtVal = (v: SpiroVal): string => {
          if (v == null) return '—';
          if (typeof v === 'object' && v !== null && 'value' in v) {
            const val = v.value != null ? String(v.value) : '—';
            const pct = v.percent != null ? ` (${v.percent}%)` : '';
            return `${val}${pct}`;
          }
          return String(v);
        };

        const metrics: { label: string; unit: string; val: SpiroVal }[] = [
          { label: t('print.fvc'), unit: t('print.predicted'), val: s.fvc },
          { label: t('print.fev1'), unit: t('print.predicted'), val: s.fev1 },
          { label: t('print.ratio'), unit: '%', val: s.fev1FvcRatio },
          { label: t('print.pef'), unit: 'L/s', val: s.pef },
          { label: 'FEF 25-75%', unit: 'L/s', val: s.fef2575 },
          { label: t('print.mvv'), unit: t('print.perMinute'), val: s.mvv },
        ].filter(m => m.val != null && m.val !== 0);

        return (
          <div className="space-y-3 text-xs">
            {/* Badges */}
            <div className="flex gap-2 flex-wrap">
              {s.preBronchodilator != null && (
                <span className="px-2 py-0.5 rounded bg-muted text-muted-ink font-bold text-xs">
                  {s.preBronchodilator ? t('print.before') : t('print.after')}
                </span>
              )}
              {s.quality && (
                <span className="px-2 py-0.5 rounded bg-soft text-primary font-bold text-xs">
                  {t('print.quality')}: {s.quality}
                </span>
              )}
            </div>

            {/* Metrics table */}
            {metrics.length > 0 && (
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-input">
                    <th className="py-1 text-left font-bold text-muted-foreground w-[55%]">{t('print.indicator')}</th>
                    <th className="py-1 text-center font-bold text-muted-foreground w-[25%]">{t('print.value')}</th>
                    <th className="py-1 text-right font-bold text-muted-foreground w-[20%]">{t('print.unit')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {metrics.map((m, idx) => (
                    <tr key={idx}>
                      <td className="py-1.5 text-foreground font-semibold">{m.label}</td>
                      <td className="py-1.5 text-center text-foreground font-bold">{fmtVal(m.val)}</td>
                      <td className="py-1.5 text-right text-muted-foreground">{m.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* GOLD Stage */}
            {s.goldStage && (
              <div className="flex items-center gap-2 pt-1.5 border-t border-dashed border-border">
                <span className="text-xs font-medium text-muted-foreground">{t('print.gold')}:</span>
                <span className="font-bold text-foreground">{show(s.goldStage)}</span>
              </div>
            )}

            {/* Description */}
            {s.description && (
              <div className="flex items-start gap-2">
                <span className="text-xs font-medium text-muted-foreground shrink-0 mt-0.5">{t('print.description')}:</span>
                <span className="text-muted-ink font-medium">{s.description}</span>
              </div>
            )}

            {/* Conclusion */}
            {s.conclusion && (
              <div className="p-2 bg-surface border border-border rounded">
                <p className="text-xs font-medium text-muted-foreground mb-1">{t('print.conclusion')}</p>
                <p className="text-xs text-foreground font-bold leading-snug">{s.conclusion}</p>
              </div>
            )}
          </div>
        );
      }

      return <LabResultContent text={resultText} />;
    } catch {
      return <p className="text-sm text-foreground font-medium leading-relaxed">{resultText}</p>;
    }
  };

  return createPortal(
    <div id="printable-exam-result" className="hidden print:block font-serif">
      <style dangerouslySetInnerHTML={{
        __html: `
        @media print {
          @page {
            size: portrait;
            margin: 0;
          }
          html, body {
            height: auto !important;
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
          }
          body > * {
            display: none !important;
          }
          #printable-exam-result {
            display: block !important;
            visibility: visible !important;
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: 100% !important;
            background: white !important;
            padding: 2cm !important;
            z-index: 99999 !important;
          }
          #printable-exam-result * {
            visibility: visible !important;
          }
        }
      `}} />
      <PrintSheet
        className="p-0"
        header={
      <div>
        <div className="flex justify-between items-start">
          <div className="flex gap-4">
            <div className="w-14 h-14 bg-card rounded-2xl flex items-center justify-center shrink-0 overflow-hidden p-2 relative">
              <Image src="/logo.svg" alt={BRAND_NAME} fill className="object-contain p-2" />
            </div>
            <div className="space-y-0.5">
              <h1 className="text-lg font-bold text-foreground uppercase tracking-tight leading-tight">{clinic.name || t('printHeader.clinicName')}</h1>
              <p className="text-xs text-muted-foreground font-bold">{clinic.address || t('printHeader.clinicAddress')}</p>
              <p className="text-xs text-foreground font-bold">{clinic.phone ? `Hotline: ${clinic.phone}` : t('printHeader.clinicPhone')}</p>
            </div>
          </div>
          <div className="text-right flex flex-col items-end">
            <div className="px-3 py-1 border border-input rounded-lg bg-surface">
              <p className="text-xs text-muted-foreground font-medium leading-none mb-1">{t('patientLabels.code')}</p>
              <p className="text-sm font-mono font-bold text-foreground tracking-wider leading-none">{patient?.patientCode || '---'}</p>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center relative">
          <h2 className="text-2xl font-bold text-foreground uppercase tracking-[0.15em] relative z-10">{t('printHeader.title')}</h2>
          <div className="absolute top-1/2 left-0 w-full h-[1px] bg-muted -z-0"></div>
        </div>

        {/* Patient Biography Grid */}
        <div className="mt-10 grid grid-cols-3 gap-y-4 gap-x-6 text-xs border-t border-b border-input py-6 px-2">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground font-medium">{t('patientLabels.fullName')}</span>
            <span className="font-bold text-foreground uppercase text-[15px]">{patient?.fullName}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground font-medium">{t('patientLabels.dob')}</span>
            <span className="font-bold text-foreground">{patient?.dateOfBirth ? formats.date(patient.dateOfBirth) : '---'}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground font-medium">{t('patientLabels.gender')}</span>
            <span className="font-bold text-foreground uppercase">{patient?.gender ? tGender(patient.gender as 'MALE') : '---'}</span>
          </div>
          <div className="col-span-2 flex flex-col gap-1">
            <span className="text-xs text-muted-foreground font-medium">{t('patientLabels.address')}</span>
            <span className="font-bold text-muted-ink italic">{patient?.address || '---'}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground font-medium">{t('patientLabels.phone')}</span>
            <span className="font-bold text-foreground">{patient?.phone || '---'}</span>
          </div>
          <div className="col-span-2 flex flex-col gap-1">
            <span className="text-xs text-muted-foreground font-medium">{t('patientLabels.doctor')}</span>
            <span className="font-bold text-foreground uppercase">{doctorName(doctor?.fullName) || '---'}</span>
          </div>
        </div>
      </div>

        }
        signature={
        <div className="grid grid-cols-2 mt-12 items-end">
          <div />
          <div className="text-center space-y-24">
            <div className="space-y-1">
              <p className="text-sm text-muted-ink font-bold italic">{formats.longDate(new Date())}</p>
              <div className="flex flex-col items-center">
                <p className="text-[15px] font-bold text-foreground uppercase tracking-[0.1em]">{t('doctorSignature')}</p>
                <div className="w-16 h-px bg-foreground mt-2"></div>
              </div>
            </div>
            <div className="space-y-1 translate-y-4">
              <p className="text-[18px] font-bold text-foreground uppercase leading-none">{doctorName(doctor?.fullName)}</p>
              <p className="text-xs text-muted-foreground font-medium">{doctor?.title}</p>
            </div>
          </div>
        </div>
        }
      >
      <div className="space-y-10">
        {/* Vitals Strip */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold text-foreground uppercase tracking-widest border-l-4 border-input pl-3">
            {t('sections.symptoms')}
          </h3>
          <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm font-bold text-foreground pb-4 border-b border-dashed border-border">
            <div className="flex gap-2">
              <span className="text-muted-foreground font-medium text-xs self-center">{commonT('symptoms.bp')}:</span>
              <span>{record.bloodPressure || '--/--'} mmHg</span>
            </div>
            <div className="flex gap-2">
              <span className="text-muted-foreground font-medium text-xs self-center">{commonT('symptoms.heartRate')}:</span>
              <span>{record.heartRate || '--'} bpm</span>
            </div>
            <div className="flex gap-2">
              <span className="text-muted-foreground font-medium text-xs self-center">{commonT('symptoms.temperature')}:</span>
              <span>{record.temperature ? Number(record.temperature).toFixed(1) : '--'} °C</span>
            </div>
            <div className="flex gap-2">
              <span className="text-muted-foreground font-medium text-xs self-center">{commonT('symptoms.spO2')}:</span>
              <span>{record.spO2 || '--'} %</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 pt-2">
            <div className="space-y-2">
              <h4 className="text-xs font-medium text-muted-foreground">{commonT('symptoms.chiefComplaint')}</h4>
              <p className="text-sm text-foreground font-bold leading-relaxed">
                {record.chiefComplaint || t('empty')}
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="text-xs font-medium text-muted-foreground">{commonT('symptoms.clinicalFindings')}</h4>
              <p className="text-sm text-foreground leading-relaxed font-medium">
                {record.clinicalFindings || t('empty')}
              </p>
            </div>
          </div>
        </section>

        {/* Lab Results Table */}
        {labOrders.length > 0 && (
          <section className="space-y-4">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-widest border-l-4 border-input pl-3">
              {t('sections.labResults')}
            </h3>
            <div className="border border-input overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface border-b border-input">
                    <th className="px-4 py-4 text-xs font-medium text-foreground w-[40%] border-r border-input">{t('table.testName')}</th>
                    <th className="px-4 py-4 text-xs font-medium text-foreground">{t('table.result')}</th>
                  </tr>
                </thead>
                <tbody>
                  {labOrders.map((order) => (
                    <tr key={order.id} className="border-b border-border last:border-0 hover:bg-surface/50">
                      <td className="px-4 py-4 text-sm font-bold text-foreground border-r border-border">{order.testName}</td>
                      <td className="px-4 py-4">
                        {order.result ? (
                          <div className="space-y-1">
                            {renderLabResultContent(order.result.resultText || '')}
                            {order.result.isAbnormal && (
                              <p className="text-xs text-destructive font-bold pt-1">
                                {order.result.abnormalNote || commonT('services.results.abnormal')}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">{commonT('services.status.pending')}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {visitServiceOrders.length > 0 && (
          <section className="space-y-4">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-widest border-l-4 border-input pl-3">
              {t('sections.specialistResults')}
            </h3>
            <div className="border border-input overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface border-b border-input">
                    <th className="px-4 py-4 text-xs font-medium text-foreground w-[40%] border-r border-input">{t('print.specialistService')}</th>
                    <th className="px-4 py-4 text-xs font-medium text-foreground">{t('print.resultAndAdvice')}</th>
                  </tr>
                </thead>
                <tbody>
                  {visitServiceOrders.map((vso) => (
                    <tr key={vso.id} className="border-b border-border last:border-0 hover:bg-surface/50">
                      <td className="px-4 py-4 border-r border-border">
                        <div className="font-bold text-foreground text-sm uppercase">{vso.service?.name}</div>
                        {vso.performer?.fullName && (
                          <div className="text-xs text-muted-foreground font-bold mt-1 italic">{doctorName(vso.performer.fullName)}</div>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        {vso.status === 'COMPLETED' ? (
                          <div className="space-y-3">
                            {vso.resultText && (
                              <LabResultContent text={vso.resultText} />
                            )}

                            {vso.isAbnormal && (
                              <div className="flex items-center gap-2 p-2 bg-destructive-soft border border-destructive/25 rounded-lg">
                                <span className="w-2 h-2 rounded-full bg-destructive animate-pulse"></span>
                                <p className="text-xs text-destructive font-medium">
                                  {vso.abnormalNote || t('print.abnormal')}
                                </p>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">{commonT('services.status.pending')}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Diagnosis & Treatment */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold text-foreground uppercase tracking-widest border-l-4 border-input pl-3">
            {t('sections.diagnosis')}
          </h3>
          <div className="space-y-4">
            <div className="flex flex-col gap-2">
              <span className="text-muted-foreground font-medium text-xs">[ICD-10: {record.diagnosisCode || '---'}]</span>
              <h4 className="text-[18px] font-bold text-foreground uppercase underline decoration-muted-foreground underline-offset-8">{record.diagnosisName || t('noDiagnosis')}</h4>
            </div>
            <div className="mt-4">
              <p className="text-xs text-muted-foreground font-medium mb-2">{commonT('diagnosis.treatment')}</p>
              <p className="text-[15px] font-bold text-foreground leading-relaxed italic">{record.treatmentPlan}</p>
            </div>

            {record.followUpDate && (
              <div className="flex items-center gap-2 pt-4 text-xs text-foreground border-t border-input">
                <span className="font-medium text-muted-foreground text-xs">{t('followUpAt')}:</span>
                <span className="font-bold">{formats.date(record.followUpDate)}</span>
                {record.followUpNote && <span className="ml-2 underline underline-offset-4 decoration-muted-foreground">{record.followUpNote}</span>}
              </div>
            )}
          </div>
        </section>

        {/* Prescription Table */}
        {(prescriptionItems.length > 0 || record.prescription?.notes) && (
          <section className="space-y-4 break-before-auto">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-widest border-l-4 border-input pl-3">
              {t('sections.prescription')}
            </h3>

            {prescriptionItems.length > 0 ? (
              <div className="space-y-4">
                {(() => {
                  const serviceMap = new Map<string, string>();
                  record.labOrders?.forEach(o => serviceMap.set(o.id, o.testName));
                  record.visitServiceOrders?.forEach(o => serviceMap.set(o.id, o.service?.name || t('unknownService')));

                  const serviceLinked = prescriptionItems.filter(i => i.labOrderId || i.visitServiceOrderId);
                  const general = prescriptionItems.filter(i => !i.labOrderId && !i.visitServiceOrderId);
                  const groupedMap = new Map<string, typeof prescriptionItems>();

                  serviceLinked.forEach(item => {
                    const sId = (item.labOrderId || item.visitServiceOrderId)!;
                    if (!groupedMap.has(sId)) groupedMap.set(sId, []);
                    groupedMap.get(sId)!.push(item);
                  });

                  return (
                    <>
                      {[...groupedMap.entries()].map(([sId, items]) => (
                        <div key={sId} className="border border-input rounded-lg overflow-hidden">
                          <div className="bg-muted px-4 py-2 border-b border-input">
                            <span className="text-xs font-medium text-foreground">
                              [ {serviceMap.get(sId) || t('unknownService')} ]
                            </span>
                          </div>
                          <table className="w-full text-left border-collapse">
                            <tbody>
                              {items.map((item, idx) => (
                                <tr key={idx} className="border-b border-border last:border-0 hover:bg-surface/50 transition-colors">
                                  <td className="px-4 py-4 border-r border-border w-1/3">
                                    <div className="font-bold text-foreground text-[15px]">{idx + 1}. {item.medicineName}</div>
                                  </td>
                                  <td className="px-4 py-4 text-center font-bold text-foreground text-xs border-r border-border leading-none">
                                    {item.quantity} {item.unit}
                                  </td>
                                  <td className="px-4 py-4 space-y-1">
                                    <p className="text-sm text-foreground font-bold">{medicineUse(item)}</p>
                                    {item.instructions && <p className="text-xs text-muted-foreground italic">“{item.instructions}”</p>}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ))}

                      {general.length > 0 && (
                        <div className="border border-input rounded-lg overflow-hidden">
                          <div className="bg-surface px-4 py-2 border-b border-input">
                            <span className="text-xs font-medium text-muted-foreground leading-none">
                              {t('generalPrescription')}
                            </span>
                          </div>
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-card border-b border-input">
                                <th className="px-4 py-3 text-xs font-medium text-foreground border-r border-input">{t('table.medName')}</th>
                                <th className="px-4 py-3 text-xs font-medium text-foreground text-center border-r border-input w-24">{t('table.qty')}</th>
                                <th className="px-4 py-3 text-xs font-medium text-foreground">{t('table.usage')}</th>
                              </tr>
                            </thead>
                            <tbody>
                              {general.map((item, idx) => (
                                <tr key={idx} className="border-b border-border last:border-0 hover:bg-surface/50">
                                  <td className="px-4 py-4 border-r border-border">
                                    <div className="font-bold text-foreground text-[15px]">{idx + 1}. {item.medicineName}</div>
                                  </td>
                                  <td className="px-4 py-4 text-center font-bold text-foreground text-xs border-r border-border leading-none">
                                    {item.quantity} {item.unit}
                                  </td>
                                  <td className="px-4 py-4 space-y-1">
                                    <p className="text-sm text-foreground font-bold">{medicineUse(item)}</p>
                                    {item.instructions && <p className="text-xs text-muted-foreground italic">“{item.instructions}”</p>}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic pl-4">{t('noMeds')}</p>
            )}

            {record.prescription?.notes && (
              <div className="p-4 border border-border rounded-lg mt-6 bg-surface/20">
                <p className="text-xs text-muted-foreground font-medium mb-1">{commonT('prescription.notesLabel')}</p>
                <p className="text-sm text-foreground font-medium italic">{record.prescription.notes}</p>
              </div>
            )}
          </section>
        )}
      </div>
      </PrintSheet>
    </div>,
    document.body
  );
}
