import { useTranslations } from 'next-intl';
import {
  ArrowLeftIcon,
  FlaskIcon,
  CameraIcon,
  MagnifyingGlassIcon,
  HeartIcon,
  WindIcon,
  FilesIcon,
} from '@phosphor-icons/react';
import { LabOrder } from '@/features/lab/api/lab-orders';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useTestName } from '@/hooks/useTestName';

interface WorkbenchHeaderProps {
  order: LabOrder;
  isCompleted: boolean;
  onBack: () => void;
}

export function WorkbenchHeader({
  order,
  isCompleted,
  onBack
}: WorkbenchHeaderProps) {
  const tIcon = useTranslations('ui.iconButtons');  
  const getIcon = () => {
    const type = order.service?.labFormType;
    switch (type) {
      case 'BLOOD_LAB': return <FlaskIcon className="text-lab" size={24} />;
      case 'IMAGING': return <CameraIcon className="text-done" size={24} />;
      case 'ECG': return <HeartIcon className="text-destructive" size={24} />;
      case 'ENDOSCOPY': return <MagnifyingGlassIcon className="text-warn" size={24} />;
      case 'SPIROMETRY': return <WindIcon className="text-primary" size={24} />;
      default: return <FilesIcon className="text-muted-ink" size={24} />;
    }
  };

  const getBadgeColor = () => {
    const type = order.service?.labFormType;
    switch (type) {
      case 'BLOOD_LAB': return "bg-lab-soft text-lab border-lab/25";
      case 'IMAGING': return "bg-done-soft text-done border-done/25";
      case 'ECG': return "bg-destructive-soft text-destructive border-destructive/25";
      case 'ENDOSCOPY': return "bg-warn-soft text-warn border-warn/25";
      case 'SPIROMETRY': return "bg-soft text-primary border-primary/25";
      default: return "bg-muted text-muted-ink border-border";
    }
  };

  const typeName = () => {
    const type = order.service?.labFormType;
    return t(`workspace.types.${type ?? 'GENERAL'}`);
  };

  const t = useTranslations('technicianWorklist');
  const testName = useTestName();
  const doctorName = useDoctorName();

  return (
    <div className="bg-card backdrop-blur-md border-b border-border h-20 px-8 flex items-center justify-between sticky top-0 z-10 shadow-sm">
      <div className="flex items-center gap-6">
        <Button
          aria-label={tIcon('back')} 
          variant="ghost" 
          size="icon" 
          className="rounded-xl hover:bg-muted border border-border w-10 h-10 transition-all active:scale-95" 
          onClick={onBack}
        >
          <ArrowLeftIcon size={18} className="text-muted-ink" />
        </Button>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-surface border border-border flex items-center justify-center shadow-inner">
            {getIcon()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-foreground tracking-tight font-space-grotesk">{testName(order)}</h1>
              <span className={cn(
                "text-xs font-medium px-2.5 py-0.5 rounded-full border",
                getBadgeColor()
              )}>
                {typeName()}
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-medium mt-0.5">
              <span className="text-muted-ink font-mono">#{order.id.split('-')[0].toUpperCase()}</span> · {t('workspace.doctor')}: <span className="text-muted-ink font-bold">{doctorName(order.booking?.doctor.fullName)}</span>
            </p>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-3">
        <div className="flex flex-col items-end mr-4">
          <span className="text-xs font-medium text-muted-foreground leading-none">
            {t('worklist.columns.status')}
          </span>
          <span className={cn(
            "text-xs font-medium mt-1",
            isCompleted ? "text-done" : "text-warn"
          )}>
            {isCompleted ? t('workspace.status.completed') : t('workspace.status.processing')}
          </span>
        </div>
      </div>
    </div>
  );
}
