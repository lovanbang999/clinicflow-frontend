'use client';

import { useDoctorName } from '@/hooks/useDoctorName';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import { Booking } from '@/types';
import { BRAND_SHORT_NAME } from '@/lib/seo/site';
import { useFormat } from '@/hooks/useFormat';

interface PrintableWalkinTicketProps {
  booking: Booking;
  queue?: {
    queuePosition: number;
  };
}

export function PrintableWalkinTicket({ booking, queue }: PrintableWalkinTicketProps) {
  const formats = useFormat();
  const t = useTranslations('doctorWorkspace.printables.ticket');
  const doctorName = useDoctorName();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  if (!mounted) return null;

  const content = (
    <div id="printable-ticket" className="hidden print:block font-sans text-sm pb-10">
      <style dangerouslySetInnerHTML={{__html: `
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
          #printable-ticket {
            display: block !important;
            visibility: visible !important;
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: 100% !important;
            background: white !important;
            padding: 1.5cm !important;
            z-index: 99999 !important;
          }
          #printable-ticket * {
            visibility: visible !important;
          }
        }
      `}} />
      <div 
        className="mx-auto border-2 border-input border-dashed bg-card text-foreground p-8 mt-4"
        style={{ width: '100%', maxWidth: '380px' }}
      >
        {/* Header */}
        <div className="text-center mb-6 border-b-2 border-input pb-4">
          <h1 className="text-2xl font-bold text-foreground uppercase tracking-tighter">{t('clinicName')}</h1>
          <p className="text-xs font-medium text-muted-ink mt-1">{t('tagline')}</p>
          <p className="text-xs text-muted-foreground mt-1">{t('address')}</p>
        </div>

        {/* Ticket Number */}
        <div className="text-center mb-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-foreground mb-2">{t('title')}</h2>
          <div className="text-7xl font-bold text-foreground mb-2 py-4 bg-surface border border-border rounded-2xl">
            {queue?.queuePosition || '---'}
          </div>
          <p className="text-base font-bold text-foreground uppercase">
             {booking.service?.name || t('generalExam')}
          </p>
          <p className="text-xs font-bold text-muted-ink mt-1">
            {t('doctor')}: {doctorName(booking.doctor?.fullName) || '—'}
          </p>
          {booking.room && (
            <p className="text-xs font-bold text-foreground mt-1">
              {t('room')}: {booking.room.name}
            </p>
          )}
        </div>

        {/* Info Grid */}
        <div className="text-xs space-y-3 mb-8 border-t-2 border-input border-dotted pt-6">
          <div className="flex justify-between items-baseline">
            <span className="text-muted-ink font-medium text-xs">{t('fullName')}</span>
            <span className="font-bold text-foreground text-right uppercase">
              {booking.patientProfile?.fullName}
            </span>
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-muted-ink font-medium text-xs">{t('bookingCode')}</span>
            <span className="font-mono font-bold text-foreground">{booking.bookingCode || '—'}</span>
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-muted-ink font-medium text-xs">{t('phone')}</span>
            <span className="font-bold text-foreground">{booking.patientProfile?.phone || '—'}</span>
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-muted-ink font-medium text-xs">{t('printTime')}</span>
            <span className="font-bold text-foreground">{formats.dateTime(new Date())}</span>
          </div>
        </div>

        {/* Instruction Footer */}
        <div className="bg-surface px-4 py-5 rounded-xl border border-border text-center">
          <p className="text-xs font-medium text-foreground leading-relaxed">
            {t('instruction1')}
          </p>
          <p className="text-xs font-medium text-foreground mt-1">
            {t('instruction2')}
          </p>
          <p className="text-xs text-muted-ink mt-3 italic font-bold">
            {t('greeting')}
          </p>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-xs text-muted-foreground font-medium">
          {BRAND_SHORT_NAME} - Powered by ANTIGRAVITY
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
