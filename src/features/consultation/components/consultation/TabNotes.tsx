'use client';

import { useState, useEffect } from 'react';
import type { QueueRecord } from '@/features/queue/api/queue';
import { medicalRecordsApi, type VisitResultsResponse } from '@/features/medical-records/api/medical-records';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

interface TabNotesProps {
  item: QueueRecord;
  medicalRecord: VisitResultsResponse | null;
  onChange: () => void;
  isReadOnly?: boolean;
}

export function TabNotes({ item, medicalRecord, onChange, isReadOnly }: TabNotesProps) {
  const t = useTranslations('emr.visit.notesTab');
  const tShared = useTranslations('emr.visit.shared');
  const [notes, setNotes] = useState('');
  const [instructions, setInstructions] = useState(''); // Could map to followUpNote or similar if we wanted
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (medicalRecord) {
      setNotes(medicalRecord.doctorNotes || '');
      setInstructions(medicalRecord.followUpNote || '');
    }
  }, [medicalRecord]);

  const handleSave = async () => {
    if (isSubmitting || isReadOnly) return; // Prevent double save
    try {
      setIsSubmitting(true);
      // We use saveSymptoms for doctorNotes and followUpNote
      await medicalRecordsApi.saveSymptoms(item.bookingId, {
        doctorNotes: notes,
        followUpNote: instructions
      });
      onChange();
    } catch (error) {
      void error;
      toast.error(t('errors.save'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-5 animate-in fade-in duration-300">
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
          <div className="text-xs font-medium text-foreground">{t('doctorNote')}</div>
          {isReadOnly && <span className="text-xs bg-warn-soft text-warn px-2 py-0.5 rounded-full font-bold ml-2">{tShared('readOnly')}</span>}
        </div>
        
        <div className="mb-4">
          <label className="block text-xs font-medium text-muted-foreground mb-1">{t('clinicalComment')}</label>
          <textarea 
            className="w-full border border-border rounded-md p-2 text-xs focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 min-h-[100px] disabled:opacity-70 disabled:bg-surface"
            placeholder={t('clinicalCommentPlaceholder')}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={handleSave}
            disabled={isReadOnly}
          />
        </div>

        <div>
           <label className="block text-xs font-medium text-muted-foreground mb-1">{t('instructions')}</label>
          <textarea 
             className="w-full border border-border rounded-md p-2 text-xs focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 min-h-[80px] disabled:opacity-70 disabled:bg-surface"
             placeholder={t('instructionsPlaceholder')}
             value={instructions}
             onChange={(e) => setInstructions(e.target.value)}
             onBlur={handleSave}
             disabled={isReadOnly}
          />
        </div>
      </div>
    </div>
  );
}
