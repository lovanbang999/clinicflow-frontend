import { useDoctorName } from '@/hooks/useDoctorName';
import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { DoctorPatientSummary } from '@/types';
import { PatientHistoryResponse, VisitHistoryItem, medicalRecordsApi } from '@/features/medical-records/api/medical-records';
import { CalendarDotsIcon, CaretDownIcon, CircleNotchIcon, ClipboardTextIcon, ClockCounterClockwiseIcon, DropIcon, FileTextIcon, FingerprintIcon, HeartIcon, ImageIcon, PhoneIcon, PillIcon, PulseIcon, StethoscopeIcon, TestTubeIcon, ThermometerIcon, UserCircleIcon, UserIcon, WarningCircleIcon, XCircleIcon } from '@phosphor-icons/react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { resultSummary } from '@/features/lab/utils/result-summary';
import { useErrorText } from '@/hooks/useErrorText';
import { useFormat } from '@/hooks/useFormat';
import { useMedicineUse } from '@/features/medical-records/hooks/useMedicineUse';
import { useTestName } from '@/hooks/useTestName';

interface DoctorPatientDrawerProps {
  patient: (Pick<DoctorPatientSummary, 'id' | 'fullName'> & { patientCode?: string }) | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DoctorPatientDrawer({ patient, open, onOpenChange }: DoctorPatientDrawerProps) {
  const tTerm = useTranslations('ui.terms');
  const testName = useTestName();
  const formats = useFormat();
  const t = useTranslations('doctorPatients');
  const tEmr = useTranslations('emr');
  const medicineUse = useMedicineUse();
  const { errorText } = useErrorText();
  const doctorName = useDoctorName();

  const [loading, setLoading] = useState(false);
  const [historyData, setHistoryData] = useState<PatientHistoryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expandedVisitId, setExpandedVisitId] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !patient?.id) return;
    setExpandedVisitId(null);
    setHistoryData(null);
    const fetchHistory = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await medicalRecordsApi.getPatientHistory(patient.id);
        setHistoryData(data);
        // Auto expand latest visit
        if (data.visits && data.visits.length > 0) {
          setExpandedVisitId(data.visits[0].id);
        }
      } catch (err: unknown) {
        setError(errorText(err));
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [patient?.id, open, errorText]);

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return '--';
    return formats.date(dateString);
  };

  const formatDateTime = (dateString: string | undefined) => {
    if (!dateString) return '--';
    return formats.dateTime(dateString);
  };

  const getTimeOnly = (dateString: string | undefined) => {
    if (!dateString) return '--:--';
    return formats.time(dateString);
  };

  const toggleVisit = (id: string) => {
    setExpandedVisitId(prev => prev === id ? null : id);
  };

  // Timeline Step Renderer
  const renderVisitTimeline = (visit: VisitHistoryItem) => {
    const bookingDate = visit.booking?.bookingDate || visit.createdAt;

    // Fallback Mock Time for Steps if not available
    const checkInTime = new Date(new Date(bookingDate).getTime() + 15 * 60000).toISOString();
    const symptomsTime = visit.createdAt;
    const isCancelled = visit.booking?.status === 'CANCELLED';

    // Helpers cho timeline
    const StepIndicator = ({ done, current, isRed }: { done: boolean, current?: boolean, isRed?: boolean }) => (
      <div className={`absolute -left-[32.5px] top-1.5 w-4 h-4 rounded-full border-2 bg-card flex items-center justify-center z-10 transition-all duration-300
        ${isRed ? 'border-destructive bg-destructive-soft shadow-float' : done ? 'border-primary bg-primary shadow-float' : current ? 'border-warn bg-warn-soft shadow-float' : 'border-input '}
      `}>
        {done && !isRed && <div className="w-1.5 h-1.5 rounded-full bg-card animate-in zoom-in duration-300" />}
      </div>
    );

    return (
      <div className="pt-2 pb-6 px-6 border-t border-border bg-surface/30 transition-all duration-500 animate-in fade-in slide-in-from-top-2">
        <div className="relative pl-6 border-l border-border space-y-8 mt-6">

          {/* Step 1: Booking */}
          <div className="relative">
            <StepIndicator done={true} />
            <div className="flex justify-between items-start mb-1.5">
              <div className="font-bold text-xs text-foreground flex items-center gap-2">
                <CalendarDotsIcon className="h-3.5 w-3.5 text-muted-foreground" />
                {tEmr('history.timeline.booking')}
              </div>
              <div className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                {formatDateTime(bookingDate)}
              </div>
            </div>
            <div className="flex gap-2">
              <Badge variant="secondary" className="text-xs bg-soft text-primary font-bold hover:bg-soft border-none px-2.5">
                {tEmr('history.timeline.bookingOffline')}
              </Badge>
            </div>
          </div>

          {/* If booking status is CANCELLED, render stop at here */}
          {isCancelled ? (
            <div className="relative">
              <StepIndicator done={true} isRed={true} />
              <div className="font-bold text-xs text-destructive flex items-center gap-2">
                <XCircleIcon className="h-3.5 w-3.5" />
                {tEmr('history.timeline.transactionEnded')}
              </div>
            </div>
          ) : (
            <>
              {/* Step 2: Check-in */}
              <div className="relative">
                <StepIndicator done={true} />
                <div className="flex justify-between items-start mb-1.5">
                  <div className="font-bold text-xs text-foreground flex items-center gap-2">
                    <UserCircleIcon className="h-3.5 w-3.5 text-muted-foreground" />
                    {tEmr('history.timeline.checkIn')}
                  </div>
                  <div className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                    {formatDateTime(checkInTime)}
                  </div>
                </div>
                <div className="text-xs text-muted-foreground font-medium">{tEmr('history.timeline.checkInDesc')}</div>
              </div>

              {/* Step 3: Symptoms */}
              <div className="relative">
                <StepIndicator done={!!visit.chiefComplaint} current={!visit.chiefComplaint} />
                <div className="flex justify-between items-start mb-1.5">
                  <div className="font-bold text-xs text-foreground flex items-center gap-2">
                    <ClipboardTextIcon className="h-3.5 w-3.5 text-muted-foreground" />
                    {tEmr('history.timeline.symptoms')}
                  </div>
                  <div className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                    {formatDateTime(symptomsTime)}
                  </div>
                </div>
                {(visit.chiefComplaint || visit.bloodPressure) && (
                  <div className="mt-2 bg-card backdrop-blur-sm border border-card/40 rounded-xl p-3 shadow-sm space-y-3">
                    {visit.chiefComplaint && (
                      <div>
                        <div className="text-xs font-medium text-muted-foreground mb-1 opacity-80">{tEmr('history.timeline.reasonForVisit')}</div>
                        <div className="text-xs font-bold text-foreground leading-relaxed">
                          {visit.chiefComplaint}
                        </div>
                      </div>
                    )}
                    {(visit.heartRate || visit.bloodPressure || visit.temperature || visit.spO2) && (
                      <div className="flex flex-wrap gap-x-5 gap-y-2 mt-2 pt-2.5 border-t border-border">
                        {visit.heartRate && (
                          <div className="flex items-center gap-1.5">
                            <PulseIcon className="h-3 w-3 text-destructive" />
                            <div className="text-xs text-muted-ink font-bold">
                              {tTerm('heartRate')}: <span className="text-foreground">{visit.heartRate} bpm</span>
                            </div>
                          </div>
                        )}
                        {visit.bloodPressure && (
                          <div className="flex items-center gap-1.5">
                            <HeartIcon className="h-3 w-3 text-destructive" />
                            <div className="text-xs text-muted-ink font-bold">
                              {tTerm('bloodPressure')}: <span className="text-foreground">{visit.bloodPressure}</span>
                            </div>
                          </div>
                        )}
                        {visit.temperature && (
                          <div className="flex items-center gap-1.5">
                            <ThermometerIcon className="h-3 w-3 text-warn" />
                            <div className="text-xs text-muted-ink font-bold">
                              {tTerm('temperature')}: <span className="text-foreground">{visit.temperature}°C</span>
                            </div>
                          </div>
                        )}
                        {visit.spO2 && (
                          <div className="flex items-center gap-1.5">
                            <DropIcon className="h-3 w-3 text-primary" />
                            <div className="text-xs text-muted-ink font-bold">
                              SpO2: <span className="text-foreground">{visit.spO2}%</span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Step 4 & 5: Services & Results (Both Specialists & Labs) */}
              {((visit.visitServiceOrders && visit.visitServiceOrders.length > 0) || (visit.labOrders && visit.labOrders.length > 0)) && (
                <div className="relative">
                  <StepIndicator 
                    done={
                      [...(visit.visitServiceOrders || []), ...(visit.labOrders || [])]
                        .every(o => o.status === 'COMPLETED' || o.status === 'CANCELLED')
                    } 
                  />
                  <div className="flex justify-between items-start mb-2">
                    <div className="font-bold text-xs text-foreground flex items-center gap-2">
                      <TestTubeIcon className="h-3.5 w-3.5 text-muted-foreground" />
                      {tEmr('history.timeline.laboratory')}
                    </div>
                  </div>
                  <div className="mt-2 space-y-2 bg-card backdrop-blur-sm border border-card/40 rounded-xl p-3 shadow-sm">
                    {/* Render Specialist Service Orders */}
                    {visit.visitServiceOrders?.map(order => (
                      <div key={order.id} className="flex justify-between items-center group bg-surface/50 p-2 rounded-lg border border-border">
                        <div className="flex items-center gap-2 overflow-hidden flex-1">
                          <span className="text-xs font-bold text-foreground truncate">
                            {order.service?.name}
                          </span>
                          {order.status === 'COMPLETED' ? (
                            <Badge variant="outline" className="text-xs h-4 leading-3 border-done/25 bg-done-soft text-done px-1.5 py-0 font-bold">{tEmr('history.timeline.serviceDone')}</Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs h-4 leading-3 border-warn/25 bg-warn-soft text-warn px-1.5 py-0 font-bold">{tEmr('history.timeline.servicePending')}</Badge>
                          )}
                        </div>
                        {order.status === 'COMPLETED' && (order.resultText || order.resultFileUrl) && (
                          <div className="text-xs font-medium text-muted-foreground ml-3 truncate max-w-[40%] flex items-center gap-1.5">
                            <span className="truncate">{resultSummary(order.resultText)}</span>
                            {order.resultFileUrl && (
                              <ImageIcon className="h-3 w-3 text-primary" />
                            )}
                          </div>
                        )}
                      </div>
                    ))}

                    {/* Render Lab/Imaging Orders */}
                    {visit.labOrders?.map(order => (
                      <div key={order.id} className="flex justify-between items-center group bg-surface/50 p-2 rounded-lg border border-border">
                        <div className="flex items-center gap-2 overflow-hidden flex-1">
                          <span className="text-xs font-bold text-foreground truncate">
                            {testName(order)}
                          </span>
                          {order.status === 'COMPLETED' ? (
                            <Badge variant="outline" className="text-xs h-4 leading-3 border-done/25 bg-done-soft text-done px-1.5 py-0 font-bold">{tEmr('history.timeline.serviceDone')}</Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs h-4 leading-3 border-warn/25 bg-warn-soft text-warn px-1.5 py-0 font-bold">{tEmr('history.timeline.servicePending')}</Badge>
                          )}
                        </div>
                        {order.status === 'COMPLETED' && (order.result?.resultText || order.result?.resultFileUrl) && (
                          <div className="text-xs font-medium text-muted-foreground ml-3 truncate max-w-[40%] flex items-center gap-1.5">
                            <span className="truncate">{resultSummary(order.result?.resultText)}</span>
                            {order.result?.resultFileUrl && (
                              <ImageIcon className="h-3 w-3 text-primary" />
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 6: Diagnosis */}
              <div className="relative">
                <StepIndicator done={!!visit.diagnosisName} />
                <div className="flex justify-between items-start mb-2">
                  <div className="font-bold text-xs text-foreground flex items-center gap-2">
                    <StethoscopeIcon className="h-3.5 w-3.5 text-muted-foreground" />
                    {tEmr('history.timeline.diagnosis')}
                  </div>
                </div>
                {visit.diagnosisName ? (
                  <div className="mt-2 bg-card backdrop-blur-sm border border-card/40 rounded-xl p-3 shadow-sm space-y-2">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="text-xs font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded">ICD-10</span>
                      {visit.diagnosisCode && (
                        <Badge variant="secondary" className="text-xs h-5 leading-5 px-2 bg-soft text-primary rounded-md font-bold border-none">
                          {visit.diagnosisCode}
                        </Badge>
                      )}
                      <span className="text-xs font-medium text-foreground">
                        {visit.diagnosisName}
                      </span>
                    </div>
                    {visit.treatmentPlan && (
                      <div className="text-xs font-bold text-muted-ink leading-relaxed border-t border-border mt-2 pt-2 italic">
                        <span className="text-xs not-italic font-medium text-muted-foreground mr-1.5 opacity-60">{tTerm('plan')}:</span>
                        {visit.treatmentPlan}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-xs text-muted-foreground italic font-medium">
                    {tEmr('history.timeline.noDiagnosis')}
                  </div>
                )}
              </div>

              {/* Step 7: Prescription */}
              <div className="relative">
                <StepIndicator done={!!(visit.prescription?.items && visit.prescription.items.length > 0)} />
                <div className="flex justify-between items-start mb-2">
                  <div className="font-bold text-xs text-foreground flex items-center gap-2">
                    <PillIcon className="h-3.5 w-3.5 text-muted-foreground" />
                    {tEmr('history.timeline.prescription')}
                  </div>
                </div>
                {visit.prescription?.items && visit.prescription.items.length > 0 ? (
                  <div className="mt-2 bg-card backdrop-blur-sm border border-card/40 rounded-xl p-3 shadow-sm space-y-2">
                    {visit.prescription.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-start border-b border-border last:border-0 pb-2 last:pb-0 mb-2 last:mb-0 group/med">
                        <div className="flex gap-2.5">
                          <div className="h-8 w-8 rounded-lg bg-surface flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0 border border-border">
                            {idx + 1}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-foreground group-hover/med:text-primary transition-colors">
                              {item.medicineName}
                            </div>
                            <div className="text-xs font-bold text-muted-foreground mt-0.5 flex items-center gap-1.5">
                              {medicineUse(item)}
                              {item.durationDays && (
                                <>
                                  <span className="w-1 h-1 rounded-full bg-fill-strong mx-0.5" />
                                  <span className="text-primary">{tEmr('history.timeline.days', { count: item.durationDays })}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-xs font-bold text-done bg-done-soft px-2 py-0.5 rounded-lg border border-done/25">
                          {item.quantity} {item.unit}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-muted-foreground italic font-medium">
                    {tEmr('history.timeline.noPrescription')}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="p-0 border-none w-full sm:max-w-[500px] md:max-w-[650px] bg-card shadow-float flex flex-col border-l border-border"
      >
        <SheetHeader className="relative overflow-hidden pt-12 pb-6 px-8 border-b border-border shrink-0 block text-left">
          <SheetDescription className="sr-only">
            {t('drawer.desc')}
          </SheetDescription>
          {/* Background elements */}
          
          <div className="relative flex flex-col md:flex-row gap-6 items-center md:items-start text-center md:text-left">
            <div className="relative shrink-0 group">
              <div className="w-24 h-24 rounded-2xl bg-primary text-primary-foreground shadow-2xl flex items-center justify-center font-bold text-4xl shrink-0 ring-8 ring-card relative">
                {historyData?.patientProfile.fullName.substring(0, 1) || patient?.fullName.substring(0, 1)}
              </div>
              <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-2xl bg-card shadow-xl border-4 border-card flex items-center justify-center">
                <FingerprintIcon className="h-4 w-4 text-primary" />
              </div>
            </div>

            <div className="flex-1 pt-1 space-y-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                  <SheetTitle className="text-3xl font-bold tracking-tight text-foreground leading-tight">
                    {historyData?.patientProfile.fullName || patient?.fullName}
                  </SheetTitle>
                  <Badge variant="outline" className="bg-soft text-primary border-primary/25 font-medium text-xs px-2.5 py-0.5 rounded-lg h-6">
                    {historyData?.patientProfile.patientCode || patient?.patientCode || '—'}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-muted-foreground font-medium text-xs opacity-80">
                  <span className="flex items-center gap-1.5"><UserIcon className="h-3.5 w-3.5" />{historyData?.patientProfile.gender === 'MALE' ? t('table.male') : historyData?.patientProfile.gender === 'FEMALE' ? t('table.female') : t('table.other')}</span>
                  <span className="w-1 h-1 rounded-full bg-fill-strong" />
                  <span className="flex items-center gap-1.5"><CalendarDotsIcon className="h-3.5 w-3.5" />{formatDate(historyData?.patientProfile.dateOfBirth)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-surface/80 p-2.5 rounded-2xl border border-border flex items-center gap-3 group/info hover:border-primary/25 transition-colors">
                  <div className="w-9 h-9 rounded-xl bg-card shadow-sm flex items-center justify-center shrink-0 group-hover/info:scale-110 transition-transform">
                    <PhoneIcon className="h-4 w-4 text-primary" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-medium text-muted-foreground opacity-60 leading-none mb-1">{t('drawer.contact')}</p>
                    <p className="text-xs font-bold text-foreground">{historyData?.patientProfile.phone || '--'}</p>
                  </div>
                </div>
                <div className="bg-surface/80 p-2.5 rounded-2xl border border-border flex items-center gap-3 group/info hover:border-primary/25 transition-colors">
                  <div className="w-9 h-9 rounded-xl bg-card shadow-sm flex items-center justify-center shrink-0 group-hover/info:scale-110 transition-transform">
                    <DropIcon className="h-4 w-4 text-destructive" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-medium text-muted-foreground opacity-60 leading-none mb-1">{tEmr('history.timeline.bloodType')}</p>
                    <p className="text-xs font-bold text-foreground">{historyData?.patientProfile.bloodType || '—'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {historyData?.patientProfile.allergies && (
            <div className="mt-6 px-8">
              <div className="bg-destructive-soft p-3 rounded-2xl border border-destructive/25 flex items-center gap-3 animate-pulse-highlight">
                <div className="w-8 h-8 rounded-xl bg-card shadow-sm flex items-center justify-center shrink-0">
                  <WarningCircleIcon className="h-4 w-4 text-destructive" />
                </div>
                <div>
                  <span className="text-xs font-medium text-destructive block leading-none mb-1">{tEmr('history.timeline.allergyPrefix')}</span>
                  <span className="text-xs font-bold text-destructive">{historyData.patientProfile.allergies}</span>
                </div>
              </div>
            </div>
          )}
        </SheetHeader>

        {/* MAIN CONTENT AREA */}
        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="p-8 space-y-10">
              {loading ? (
                <div className="flex flex-col items-center justify-center p-20 space-y-4">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full border-4 border-primary/25" />
                    <CircleNotchIcon className="h-12 w-12 animate-spin text-primary absolute inset-0" />
                  </div>
                  <p className="text-xs font-medium text-muted-foreground animate-pulse">{tEmr('visit.loading')}</p>
                </div>
              ) : error ? (
                <div className="p-8 text-center bg-destructive-soft border border-destructive/25 rounded-3xl animate-in zoom-in duration-500">
                  <XCircleIcon className="h-10 w-10 text-destructive mx-auto mb-4" />
                  <p className="text-sm font-bold text-destructive">{error}</p>
                </div>
              ) : historyData ? (
                <>
                  {/* TIMELINE SECTION */}
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-soft flex items-center justify-center text-primary shadow-sm border border-primary/25">
                          <ClockCounterClockwiseIcon className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-foreground uppercase tracking-tight leading-none mb-1">
                            {tEmr('history.timeline.historyListTitle')}
                          </h3>
                          <p className="text-xs font-medium text-muted-foreground opacity-60">
                            {historyData.visits?.length || 0} {tEmr('history.timeline.visitCountPostFix')}
                          </p>
                        </div>
                      </div>
                    </div>

                    {!historyData.visits || historyData.visits.length === 0 ? (
                      <div className="text-center py-20 bg-surface/50 rounded-3xl border-2 border-dashed border-border space-y-4">
                        <ClipboardTextIcon className="h-10 w-10 text-muted-foreground mx-auto" />
                        <p className="text-xs font-medium text-muted-foreground">{t('drawer.noHistory')}</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {historyData.visits.map((visit) => {
                          const isExpanded = expandedVisitId === visit.id;
                          const isCancelled = visit.booking?.status === 'CANCELLED';
                          return (
                            <Card
                              key={visit.id}
                              className={`
                                rounded-2xl border transition-all duration-500 overflow-hidden group relative flex flex-col gap-0 py-0 shadow-none
                                ${isExpanded ? 'bg-card border-primary/25 shadow-float ring-1 ring-primary/25 scale-[1.01]' : 'bg-surface/50 border-border hover:bg-card hover:border-border hover:shadow-xl '}
                              `}
                            >
                              <div
                                className="p-5 cursor-pointer flex items-center justify-between select-none relative z-10"
                                onClick={() => toggleVisit(visit.id)}
                              >
                                <div className="flex items-center gap-4 min-w-0">
                                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm border transition-transform duration-500 
                                    ${isCancelled ? 'bg-destructive-soft text-destructive border-destructive/25 ' : 'bg-soft text-primary border-primary/25 '}
                                  `}>
                                    <FileTextIcon className="h-6 w-6" />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                      <div className="text-sm font-bold text-foreground uppercase tracking-tight">
                                        {formatDate(visit.booking?.bookingDate || visit.createdAt)}
                                      </div>
                                      <span className="w-1 h-1 rounded-full bg-fill-strong" />
                                      <span className="text-primary text-xs font-medium">{getTimeOnly(visit.booking?.bookingDate || visit.createdAt)}</span>
                                    </div>
                                    <div className="text-xs text-muted-foreground font-bold flex items-center gap-2 opacity-80 truncate">
                                      <span className="text-foreground">{visit.booking?.service?.name || '--'}</span>
                                      <span className="text-muted-foreground">/</span>
                                      <span className="truncate">{doctorName(visit.booking?.doctor?.fullName) || '--'}</span>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-4 shrink-0">
                                  {isCancelled ? (
                                    <Badge className="bg-destructive-soft text-destructive border-none font-medium text-xs px-2.5 py-1 rounded-lg">
                                      {tEmr('history.timeline.cancelled')}
                                    </Badge>
                                  ) : (
                                    <Badge className="bg-done-soft text-done border-none font-medium text-xs px-2.5 py-1 rounded-lg">
                                      {tEmr('history.timeline.completed')}
                                    </Badge>
                                  )}
                                  <div className={`w-8 h-8 rounded-xl bg-muted  flex items-center justify-center transition-all duration-300 ${isExpanded ? 'bg-primary text-primary-foreground rotate-180' : 'text-muted-foreground group-hover:bg-fill-strong group-hover:text-muted-ink'}`}>
                                    <CaretDownIcon className="h-4 w-4" />
                                  </div>
                                </div>
                              </div>

                              {/* Expansion Panel content */}
                              <div className={`grid transition-all duration-500 ease-in-out ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 overflow-hidden'}`}>
                                <div className="overflow-hidden">
                                  {renderVisitTimeline(visit)}
                                </div>
                              </div>
                            </Card>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Footer note */}
                  <div className="pt-10 border-t border-border text-center space-y-3 pb-8">
                     <FingerprintIcon className="h-8 w-8 text-muted-foreground mx-auto" />
                     <p className="text-xs font-medium text-muted-foreground">{tEmr('history.timeline.transactionEnded')}</p>
                  </div>
                </>
              ) : null}
            </div>
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  );
}
