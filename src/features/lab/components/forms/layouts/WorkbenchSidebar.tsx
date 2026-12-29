import { useTranslations } from 'next-intl';
import { useState } from 'react';
import {
  UserIcon,
  ActivityIcon,
  StethoscopeIcon,
  WarningCircleIcon,
  CheckIcon,
  ClockIcon,
  FileTextIcon,
  CalendarIcon,
} from '@phosphor-icons/react';
import { splitLabFileUrls } from '@/features/lab/api/lab-files';
import { LabOrder } from '@/features/lab/api/lab-orders';
import { LabFileButton } from '@/features/lab/components/results/LabFile';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { usePermissions } from '@/lib/auth/usePermissions';
import { calcAge } from '@/lib/utils/patient.utils';
import { useDoctorName } from '@/hooks/useDoctorName';
import { resultSummary } from '@/features/lab/utils/result-summary';
import { useFormat } from '@/hooks/useFormat';
import { useTestName } from '@/hooks/useTestName';

interface WorkbenchSidebarProps {
  order: LabOrder;
  allOrders: LabOrder[];
  activeId: string;
  onSelectOrder: (id: string) => void;
}

type RecentResultItem = NonNullable<LabOrder['recentResults']>[number];

export function WorkbenchSidebar({
  order,
  allOrders,
  activeId,
  onSelectOrder,
}: WorkbenchSidebarProps) {
  const formats = useFormat();
  const t = useTranslations('technicianWorklist');
  const testName = useTestName();
  const allowed = usePermissions();
  const [selectedHistory, setSelectedHistory] = useState<RecentResultItem | null>(null);

  const p = order.patientProfile;
  const b = order.booking;
  const vitals = order.medicalRecord;
  const doctorName = useDoctorName();

  const age = calcAge(p?.dateOfBirth);

  return (
    <div className="space-y-6">
      {/* Patient Card */}
      <Card className="rounded-2xl border-border shadow-sm overflow-hidden bg-card">
        <div className="bg-surface border-b border-border px-5 py-3">
          <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
            <UserIcon size={14} />
            {t('workspace.patientInfo')}
          </h3>
        </div>
        <CardContent className="p-5 space-y-3">
          <div className="flex flex-col gap-1.5">
            <div className="font-bold text-foreground text-base leading-tight">
              {p?.fullName ?? '—'}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-muted-foreground">
                {age !== null && `${age} ${t('workspace.sidebar.ageUnit')} • `}{p?.gender === 'MALE' ? t('workspace.gender.male') : p?.gender === 'FEMALE' ? t('workspace.gender.female') : '—'}
              </span>
              <span className="text-xs font-bold font-mono text-primary bg-soft px-1.5 py-0.5 rounded">
                {p?.patientCode ?? '—'}
              </span>
            </div>
            {order.booking?.bookingCode && (
              <div className="text-xs text-muted-foreground font-medium">
                {t('result.form.bookingCodeLabel')}: {order.booking.bookingCode}
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-border flex flex-col gap-2">
            {allowed('allergy.read') && (
            <div className={`flex items-center gap-2 ${vitals?.allergies ? 'text-destructive' : 'text-warn'}`}>
              <WarningCircleIcon size={14} weight="fill" />
              <span className="text-xs font-semibold">
                {t('workspace.sidebar.allergy')}: {vitals?.allergies || t('workspace.sidebar.noAllergy')}
              </span>
            </div>
            )}
            <div className="flex items-center gap-2 text-muted-ink">
              <StethoscopeIcon size={14} />
              <span className="text-xs font-bold">{doctorName(b?.doctor?.fullName) || '—'}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Doctors see these; technicians do not get them from the backend */}
      {allowed('vitals.read') && (
      <Card className="rounded-2xl border-border shadow-sm overflow-hidden bg-card">
        <div className="bg-surface border-b border-border px-5 py-3">
          <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
            <ActivityIcon size={14} />
            {t('workspace.vitals.title')}
          </h3>
        </div>
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">{t('workspace.vitals.bp')}</span>
            <span className="text-sm font-bold text-muted-ink">{vitals?.bloodPressure || '--'} <span className="text-xs text-muted-foreground font-bold">mmHg</span></span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">{t('workspace.vitals.hr')}</span>
            <span className="text-sm font-bold text-muted-ink">{vitals?.heartRate || '--'} <span className="text-xs text-muted-foreground font-bold">bpm</span></span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">{t('workspace.vitals.spo2')}</span>
            <span className="text-sm font-bold text-done">{vitals?.spO2 || '--'} <span className="text-xs text-muted-foreground font-bold">%</span></span>
          </div>
          {vitals?.temperature && (
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">{t('workspace.vitals.temp')}</span>
              <span className="text-sm font-bold text-muted-ink">{vitals.temperature} <span className="text-xs text-muted-foreground font-bold">°C</span></span>
            </div>
          )}
        </CardContent>
      </Card>
      )}

      {/* Instructions & Diagnosis Card */}
      <Card className="rounded-2xl border-border shadow-sm overflow-hidden bg-card">
        <div className="bg-surface border-b border-border px-5 py-3">
          <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
            <FileTextIcon size={14} />
            {t('workspace.sidebar.diagAndOrder')}
          </h3>
        </div>
        <CardContent className="p-4 space-y-3 text-xs">
          {allowed('emr.read') && (
            <>
          <div>
            <div className="font-medium text-muted-foreground text-xs mb-0.5">{t('workspace.sidebar.complaint')}</div>
            <div className="text-muted-ink font-medium">{vitals?.chiefComplaint || '--'}</div>
          </div>
          <div className="pt-2 border-t border-border">
            <div className="font-medium text-muted-foreground text-xs mb-0.5">{t('workspace.sidebar.prelimDiag')}</div>
            <div className="text-muted-ink font-medium">{vitals?.diagnosisName || vitals?.clinicalFindings || '--'}</div>
          </div>
            </>
          )}
          <div className="pt-2 border-t border-border">
            <div className="font-medium text-muted-foreground text-xs mb-0.5">{t('workspace.sidebar.docNotes')}</div>
            <div className="text-muted-ink font-medium">{order.testDescription || vitals?.doctorNotes || '--'}</div>
          </div>
        </CardContent>
      </Card>

      {/* Result History Card */}
      {order.recentResults && order.recentResults.length > 0 && (
        <Card className="rounded-2xl border-border shadow-sm overflow-hidden bg-card">
          <div className="bg-surface border-b border-border px-5 py-3">
            <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
              <ClockIcon size={14} />
              {t('workspace.sidebar.resultHistory', { count: order.recentResults.length })}
            </h3>
          </div>
          <div className="divide-y divide-border max-h-[250px] overflow-y-auto">
            {order.recentResults.map((hist) => (
              <button
                key={hist.id}
                onClick={() => setSelectedHistory(hist)}
                className="w-full text-left p-4 hover:bg-surface transition-all flex flex-col gap-1 border-none bg-transparent cursor-pointer"
              >
                <div className="font-bold text-xs text-muted-ink truncate">{testName(hist)}</div>
                <div className="text-xs text-muted-foreground font-semibold flex items-center gap-1">
                  <CalendarIcon size={12} />
                  {hist.result?.resultDate ? formats.dateTime(hist.result.resultDate) : '—'}
                </div>
                {resultSummary(hist.result?.resultText) && (
                  <div className="text-xs text-muted-foreground truncate mt-1 bg-surface p-1 rounded font-medium">
                    {resultSummary(hist.result?.resultText)}
                  </div>
                )}
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Orders List - Condensed Card */}
      <Card className="rounded-2xl border-border shadow-sm overflow-hidden bg-card">
        <div className="bg-surface border-b border-border px-5 py-3">
          <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
            <ActivityIcon size={14} />
            {t('workspace.sidebar.otherOrders')} ({allOrders.length})
          </h3>
        </div>
        <div className="max-h-[250px] overflow-y-auto divide-y divide-border">
          {allOrders.map((itm) => {
            const isActive = itm.id === activeId;
            const isDone = itm.status === 'COMPLETED';
            
            return (
              <button
                key={itm.id}
                onClick={() => onSelectOrder(itm.id)}
                className={cn(
                  "w-full text-left p-4 transition-all flex items-center gap-3 group border-none bg-transparent cursor-pointer",
                  isActive ? "bg-soft" : "hover:bg-surface"
                )}
              >
                <div className={cn(
                  "w-1.5 h-1.5 rounded-full shrink-0 transition-all",
                  isDone ? "bg-done" : "bg-warn",
                  isActive && "scale-125 ring-4 ring-primary/25"
                )} />
                <div className="flex-1 min-w-0">
                  <div className={cn(
                    "font-medium text-xs truncate",
                    isActive ? "text-primary" : "text-muted-ink group-hover:text-foreground"
                  )}>
                    {testName(itm)}
                  </div>
                </div>
                {!isActive && (
                   <span className={cn(
                    "text-xs font-medium px-1.5 py-0.5 rounded",
                    isDone ? "bg-done-soft text-done" : "bg-warn-soft text-warn"
                  )}>
                    {isDone ? t('workspace.status.completed').split(' ')[0] : '...'}
                  </span>
                )}
                {isDone && <CheckIcon size={12} className="text-done" />}
              </button>
            );
          })}
        </div>
      </Card>

      {/* History Details Dialog */}
      <Dialog open={!!selectedHistory} onOpenChange={(open) => !open && setSelectedHistory(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('workspace.sidebar.oldResultDetail')}</DialogTitle>
            <DialogDescription>
              {t('workspace.sidebar.oldResultDesc')}
            </DialogDescription>
          </DialogHeader>
          {selectedHistory && (
            <div className="space-y-4 mt-2 text-sm">
              <div>
                <span className="font-medium text-muted-foreground block text-xs">{t('workspace.sidebar.serviceLabel')}</span>
                <span className="font-bold text-foreground text-base">{testName(selectedHistory)}</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="font-medium text-muted-foreground block text-xs">{t('workspace.sidebar.performedDate')}</span>
                  <span className="font-semibold text-muted-ink">
                    {selectedHistory.result?.resultDate ? formats.dateTime(selectedHistory.result.resultDate) : '—'}
                  </span>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground block text-xs">{t('workspace.sidebar.technicianLabel')}</span>
                  <span className="font-semibold text-muted-ink">
                    {selectedHistory.assignedTechnician?.fullName || selectedHistory.result?.recordedBy || '—'}
                  </span>
                </div>
              </div>
              <div className="pt-2 border-t border-border">
                <span className="font-medium text-muted-foreground block text-xs mb-1">{t('workspace.sidebar.conclusionOrDetail')}</span>
                <div className="bg-surface p-4 rounded-xl font-medium text-muted-ink whitespace-pre-wrap leading-relaxed shadow-inner">
                  {selectedHistory.result?.resultText || t('workspace.sidebar.noResultContent')}
                </div>
              </div>
              {selectedHistory.result?.resultFileUrl && (
                <div className="pt-2 border-t border-border">
                  <span className="font-medium text-muted-foreground block text-xs mb-1">{t('workspace.sidebar.attachedFile')}</span>
                  <div className="flex flex-wrap gap-2">
                    {splitLabFileUrls(selectedHistory.result.resultFileUrl).map((url, index) => (
                      <LabFileButton
                        key={index}
                        url={url}
                        className="text-xs text-primary bg-soft hover:bg-soft px-3 py-1.5 rounded-lg border border-primary/25 font-bold transition-all inline-flex items-center gap-1.5"
                      >
                        <FileTextIcon size={14} />
                        {t('workspace.sidebar.viewDocument', { num: index + 1 })}
                      </LabFileButton>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
