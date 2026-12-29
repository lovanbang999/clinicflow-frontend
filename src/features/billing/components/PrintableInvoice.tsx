'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Invoice } from '@/features/billing/api/billing';
import { useTranslations } from 'next-intl';
import { useClinicProfile } from '@/features/settings/hooks/useClinicProfile';
import { useFormat } from '@/hooks/useFormat';
import { useDoctorName } from '@/hooks/useDoctorName';

export function PrintableInvoice({ invoice }: { invoice: Invoice }) {
  const doctorName = useDoctorName();
  const tTerm = useTranslations('ui.terms');
  const tStatus = useTranslations('domain.status.invoice');
  const formats = useFormat();
  const t = useTranslations('doctorWorkspace.printables.invoice');
  const clinic = useClinicProfile();
  const clinicName = clinic.name || t('clinicName');
  const clinicPhone = clinic.phone || t('contact');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Wrapping in timeout to avoid lint error about synchronous setState in effect
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);


  if (!mounted) return null;

  const content = (
    <div id="printable-invoice" className="hidden print:block w-full bg-card text-foreground font-sans text-[11pt] leading-normal">
      {/* Universal Print Script - Forces ONLY this component to be visible */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          @page { size: A4 portrait; margin: 0; }
          html, body { 
            height: auto !important; 
            overflow: visible !important; 
            margin: 0 !important; 
            padding: 0 !important;
            background: white !important;
          }
          body > * { display: none !important; }
          #printable-invoice { 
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
          #printable-invoice * { visibility: visible !important; }
        }
      `}} />

      {/* Clean Header */}
      <div className="border-b-2 border-input pb-4 mb-6">
        <h1 className="text-2xl font-bold text-foreground tracking-tight uppercase">{clinicName}</h1>
        <p className="text-[10pt] font-medium text-muted-foreground uppercase tracking-widest">{t('clinicSub')}</p>
        <div className="mt-2 text-[9pt] space-y-0.5 text-muted-ink">
           <p><span className="font-semibold">{t('addressLabel')}:</span> {clinic.address || t('address')}</p>
           <p><span className="font-semibold">{tTerm('hotline')}:</span> {clinicPhone} - <span className="font-semibold">{t('taxIdLabel')}:</span> {clinic.taxId || t('taxId')}</p>
        </div>
      </div>

      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-2xl font-bold uppercase tracking-tighter text-foreground">{t('title')}</h2>
          <p className="text-[10pt] text-muted-foreground mt-1">{t('numberLabel')}: <span className="font-mono font-bold text-foreground">{invoice.invoiceNumber}</span></p>
        </div>
        <div className="text-right text-[9pt] text-muted-foreground italic">
          {formats.dateTime(invoice.createdAt)}
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6 border-b border-border pb-4">
        <div>
          <p className="font-bold underline">{t('patientInfo')}:</p>
          <p>{t('fullName')}: <span className="font-bold uppercase">{invoice.booking?.patientProfile?.fullName}</span></p>
          <p>{tTerm('recordId')}: {invoice.booking?.patientProfile?.patientCode || '—'}</p>
          <p>{tTerm('phone')}: {invoice.booking?.patientProfile?.phone || '—'}</p>
        </div>
        <div>
          <p className="font-bold underline">{t('orderInfo')}:</p>
          <p>{t('doctor')}: {doctorName(invoice.booking?.doctor?.fullName) || '—'}</p>
          <p>{t('status')}: <span className="font-bold uppercase">{tStatus(invoice.status)}</span></p>
          <p>{tTerm('printedOn')}: {formats.date(new Date())}</p>
        </div>
      </div>

      {/* Minimal Table */}
      <table className="w-full mb-6 text-[9pt]">
        <thead>
          <tr className="border-b border-border">
            <th className="py-1 text-left">{t('colService')}</th>
            <th className="py-1 text-center w-12">{t('colQuantity')}</th>
            <th className="py-1 text-right w-24">{t('colPrice')}</th>
            <th className="py-1 text-right w-24">{t('colTotal')}</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item) => (
            <tr key={item.id} className="border-b border-border">
              <td className="py-2">{item.itemName}</td>
              <td className="py-2 text-center">{item.quantity}</td>
              <td className="py-2 text-right">{formats.money(item.unitPrice)}</td>
              <td className="py-2 text-right font-bold">{formats.money(item.totalPrice)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Simple Totals */}
      <div className="flex justify-end mb-10">
        <div className="w-64 space-y-1">
          <div className="flex justify-between">
            <span>{t('totalCost')}:</span>
            <span>{formats.money(invoice.totalAmount)}</span>
          </div>
          <div className="flex justify-between font-bold border-t border-border pt-1">
            <span className="uppercase">{t('grandTotal')}:</span>
            <span className="text-lg">{formats.money(invoice.totalAmount)}</span>
          </div>
          <p className="text-[8pt] italic text-right mt-1">({t('inWords')})</p>
        </div>
      </div>

      {/* Signature Area */}
      <div className="flex justify-between text-center mx-4 gap-4">
        <div className="w-1/3">
          <p className="font-bold">{t('sigPatient')}</p>
          <div className="h-16"></div>
          <p className="text-xs">({t('signed')})</p>
        </div>
        <div className="w-1/3">
          <p className="font-bold">{t('sigCashier')}</p>
          <div className="h-16"></div>
          <p className="text-xs">({t('signed')})</p>
        </div>
        <div className="w-1/3">
          <p className="text-[8pt] italic mb-1">{t('datePlace', { date: formats.date(new Date()) })}</p>
          <p className="font-bold">{t('clinicConfirm')}</p>
          <div className="h-12 flex items-center justify-center">
            <div className="border border-destructive rounded px-2 py-1 text-destructive text-[8pt] font-bold uppercase rotate-[-5deg] opacity-50">
              {clinicName} {t('paidStamp')}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12 text-center text-[7pt] text-muted-foreground border-t border-border pt-2">
        {t('footerText', { phone: clinicPhone })} - {tTerm('recordId')}: {invoice.id.substring(0,8).toUpperCase()}
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
