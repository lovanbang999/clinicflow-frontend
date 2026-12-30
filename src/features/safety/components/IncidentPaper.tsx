'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { loadPaperTexts, PaperLanguage, type PaperTexts } from '@/components/clinic/PaperLanguage';
import { PrintButton } from '@/components/clinic/PrintButton';
import { PrintSheet } from '@/components/clinic/PrintSheet';
import { usePatientLine } from '@/components/clinic/Person';
import { useClinicProfile } from '@/features/settings/hooks/useClinicProfile';
import { useFormat } from '@/hooks/useFormat';
import { BRAND_NAME } from '@/lib/seo/site';
import { printElement } from '@/lib/utils/print-html';
import type { Incident } from '../api/safety';
import { harmOf } from '../utils';

/** The headings of Annex III of circular 43/2018. */
function Paper({ incident, onReady }: { incident: Incident; onReady: (paper: HTMLElement) => void }) {
  const t = useTranslations('safety');
  const format = useFormat();
  const line = usePatientLine();
  const clinic = useClinicProfile();
  const paper = useRef<HTMLDivElement>(null);
  const { patient } = incident;
  const yesNo = (told?: boolean) => t(told ? 'paper.yes' : 'paper.no');

  useEffect(() => {
    if (paper.current) onReady(paper.current);
  }, [onReady]);

  const lines: [string, string | null | undefined][] = [
    [t('paper.number'), incident.number],
    [t('paper.reportedOn'), format.dateTime(incident.createdAt)],
    [t('paper.form'), t(incident.isSevere ? 'paper.required' : 'paper.voluntary')],
    [
      t('review.patient'),
      patient ? [patient.fullName, line(patient), patient.patientCode].join(', ') : t('incidents.noPatient'),
    ],
    [t('review.placeTime'), [incident.place, format.dateTime(incident.happenedAt)].join(', ')],
    [t('review.medicine'), incident.medicine],
    [t('review.what'), incident.what],
    [t('paper.firstAction'), incident.action],
    [t('paper.firstIdea'), incident.suggestion],
    [t('paper.doctor'), yesNo(incident.toldDoctor)],
    [t('paper.patient'), yesNo(incident.toldPatient)],
    [t('paper.family'), yesNo(incident.toldFamily)],
    [t('incidents.level'), `${t(`levels.${incident.level}`)}. ${t(`incidents.group.${harmOf(incident.level)}`)}`],
    [t('review.cause'), incident.cause],
    [t('review.prevention'), incident.prevention],
    [t('review.reporter'), incident.reportedBy],
    [t('review.witness'), incident.witness],
  ];

  return (
    <div ref={paper}>
      <PrintSheet
        header={
          <>
            <p className="font-semibold">{clinic.name ?? BRAND_NAME}</p>
            {clinic.address && <p>{clinic.address}</p>}
          </>
        }
        signature={
          <div className="ml-auto w-60 text-center">
            <p className="font-semibold">{t('paper.signature')}</p>
            <p className="mt-16">{incident.reportedBy}</p>
          </div>
        }
      >
        <h1 className="mb-5 text-center text-xl font-bold">{t('paper.title')}</h1>
        <dl className="grid gap-2">
          {lines.map(([label, value]) => (
            <div key={label}>
              <dt className="inline font-semibold">{label}: </dt>
              <dd className="inline">{value || t('review.notWritten')}</dd>
            </div>
          ))}
        </dl>
      </PrintSheet>
    </div>
  );
}

/** Prints the form. The official copy is Vietnamese, whatever language the page is in. */
export function PrintIncident({ incident }: { incident: Incident }) {
  const t = useTranslations('safety.review');
  // Loaded before the click, so that the name of the clinic is on the paper
  useClinicProfile();
  const [printing, setPrinting] = useState<PaperTexts | null>(null);
  const [print] = useState(() => (paper: HTMLElement) => {
    printElement(paper);
    setPrinting(null);
  });

  return (
    <>
      <PrintButton label={t('print')} onPrint={(language) => void loadPaperTexts(language).then(setPrinting)} />
      {printing && (
        <div hidden>
          <PaperLanguage texts={printing}>
            <Paper incident={incident} onReady={print} />
          </PaperLanguage>
        </div>
      )}
    </>
  );
}
