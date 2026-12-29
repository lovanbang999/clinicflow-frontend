'use client';

import {
  StethoscopeIcon,
  TestTubeIcon,
  PillIcon,
  ReceiptIcon,
  WarningCircleIcon,
  PlusIcon,
} from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useBilling } from '@/features/billing/hooks/useBilling';
import { Invoice, InvoiceType, InvoiceStatus, PaymentMethod, AddInvoiceItemDto } from '@/features/billing/api/billing';
import { bookingsApi } from '@/features/booking/api/bookings';
import { medicalRecordsApi } from '@/features/medical-records/api/medical-records';
import { Booking, BookingStatus } from '@/types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { PaymentModal } from '@/features/billing/components/PaymentModal';
import { InvoiceCard } from '@/features/billing/components/InvoiceCard';
import { useTranslations } from 'next-intl';
import { QuickAddInvoiceModal } from '@/features/billing/components/QuickAddInvoiceModal';
import { PrintableInvoice } from '@/features/billing/components/PrintableInvoice';
import { PrintableTicket, TicketData, TicketItem } from '@/components/shared/PrintableTicket';
import { useClinicProfile } from '@/features/settings/hooks/useClinicProfile';
import { usePermissions } from '@/lib/auth/usePermissions';
import { getTicketRoom } from '@/features/billing/utils/ticket-room';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { useTestName } from '@/hooks/useTestName';

interface BillingDetailWorkspaceProps {
  bookingId: string;
  onRefreshQueue: () => void;
}

const sumInvoices = (invoices: Invoice[]) =>
  invoices.reduce((sum, invoice) => sum + Number(invoice.totalAmount), 0);

export function BillingDetailWorkspace({ bookingId, onRefreshQueue }: BillingDetailWorkspaceProps) {
  const formats = useFormat();
  const router = useRouter();
  const t = useTranslations('receptionistBilling');
  const testName = useTestName();
  const doctorName = useDoctorName();

  const {
    bookingInvoices,
    fetchInvoicesByBooking,
    createInvoice,
    addPayment,
    pendingLabOrders,
    fetchPendingLabOrders,
    deleteInvoice,
  } = useBilling();

  const paidInvoices = bookingInvoices.filter((inv) => inv.status === InvoiceStatus.PAID);
  const unpaidInvoices = bookingInvoices.filter((inv) => inv.status !== InvoiceStatus.PAID);

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loadingBooking, setLoadingBooking] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);
  const allowed = usePermissions();
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [quickAddType, setQuickAddType] = useState<InvoiceType>(InvoiceType.CONSULTATION);
  const [creatingType, setCreatingType] = useState<InvoiceType | null>(null);

  // Printing states
  const [printingContent, setPrintingContent] = useState<'invoice' | 'ticket' | null>(null);
  useClinicProfile(); // Loaded early, so it is ready when printing starts.
  const [printingInvoice, setPrintingInvoice] = useState<Invoice | null>(null);
  const [printingTicketData, setPrintingTicketData] = useState<TicketData | null>(null);

  useEffect(() => {
    if (bookingId) {
      setLoadingBooking(true);
      void fetchInvoicesByBooking(bookingId);
      void fetchPendingLabOrders(bookingId);

      bookingsApi.getById(bookingId)
        .then(setBooking)
        .catch(() => {})
        .finally(() => setLoadingBooking(false));
    }
  }, [bookingId, fetchInvoicesByBooking, fetchPendingLabOrders]);

  const handlePay = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setPaymentModalOpen(true);
  };

  const handlePaymentSubmit = async (
    amount: number,
    method: PaymentMethod,
    labOrderId?: string,
  ) => {
    if (!selectedInvoice) return;
    await addPayment(selectedInvoice.id, {
      amountPaid: amount,
      paymentMethod: method,
      labOrderId,
    });

    // Note: check-in is handled server-side by billing.service → addToQueue()
    // when the CONSULTATION invoice is paid. No need to call it here.

    // B8 logic
    if (selectedInvoice.invoiceType === InvoiceType.PHARMACY) {
      try {
        await medicalRecordsApi.fulfillPrescription(bookingId, selectedInvoice.id);
      } catch (e) {
        void e;
      }
    }

    setPaymentModalOpen(false);
    setSelectedInvoice(null);
    void fetchInvoicesByBooking(bookingId);
    void fetchPendingLabOrders(bookingId);
    onRefreshQueue();
  };

  const handleCreateInvoice = (type: InvoiceType) => {
    setQuickAddType(type);
    setIsQuickAddOpen(true);
  };

  const handleQuickAddSubmit = async (labOrderIds: string[], items: AddInvoiceItemDto[]) => {
    try {
      setCreatingType(quickAddType);
      await createInvoice({
        bookingId,
        invoiceType: quickAddType,
        labOrderIds,
        items
      });
      setIsQuickAddOpen(false);
      void fetchInvoicesByBooking(bookingId);
      void fetchPendingLabOrders(bookingId);
      onRefreshQueue();
    } catch (e) {
      void e;
    } finally {
      setCreatingType(null);
    }
  };

  const handlePrintInvoice = (invoice: Invoice) => {
    setPrintingInvoice(invoice);
    setPrintingContent('invoice');
    setTimeout(() => {
      window.print();
      setPrintingContent(null);
    }, 100);
  };

  const handlePrintTicket = async (invoice: Invoice) => {
    let targetInvoice = invoice;

    if (!invoice.booking?.queueRecord && allowed('visit.checkin')) {
      try {
        const checkInRes = await bookingsApi.checkIn(bookingId);
        targetInvoice = {
          ...invoice,
          booking: {
            ...invoice.booking!,
            queueRecord: checkInRes.queue,
          }
        };
        void fetchInvoicesByBooking(bookingId);
      } catch (e) {
        void e;
      }
    }

    const booking = targetInvoice.booking;
    const ticketItems: TicketItem[] = targetInvoice.items.map((item) => ({
      serviceName: item.itemName,
      roomName: getTicketRoom(item, booking?.room?.name, t),
      doctorName: doctorName(
        item.visitServiceOrder?.performer?.fullName || (item.labOrder ? '' : booking?.doctor?.fullName),
      ), // Blank for Lab if unknown, booking doctor only for consultation
      queueNumber: item.labOrder?.queueNumber || item.visitServiceOrder?.queueNumber || targetInvoice.booking?.queueRecord?.queuePosition || '—',
      suggestedOrder: item.labOrder?.suggestedOrder || item.visitServiceOrder?.suggestedOrder,
      preparationNotes: item.labOrder?.service?.preparationNotes || item.visitServiceOrder?.service?.preparationNotes,
      type: item.labOrder ? 'LAB' : 'CONSULTATION',
    }));

    const data: TicketData = {
      patientName: booking?.patientProfile?.fullName || '—',
      patientCode: booking?.patientProfile?.patientCode || '—',
      doctorName: doctorName(booking?.doctor?.fullName),
      items: ticketItems,
      date: new Date(),
    };

    setPrintingTicketData(data);
    setPrintingContent('ticket');
    setTimeout(() => {
      window.print();
      setPrintingContent(null);
      setPrintingTicketData(null);
    }, 100);
  };

  const consultationInvoices = bookingInvoices.filter(i => i.invoiceType === InvoiceType.CONSULTATION);
  const labInvoices = bookingInvoices.filter(i => i.invoiceType === InvoiceType.SERVICE);
  const pharmacyInvoices = bookingInvoices.filter(i => i.invoiceType === InvoiceType.PHARMACY);

  if (loadingBooking && !booking) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-12 w-full max-w-2xl mx-auto rounded-full" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-12">
          <Skeleton className="h-48 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-card">
      {/* Detail Header */}
      <div className="px-8 py-6 border-b border-border bg-card sticky top-0 z-20">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
              <ReceiptIcon size={32} className="text-primary" />
              {booking?.patientProfile?.fullName}
            </h2>
            <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground font-medium">
              <span>{t('detail.patientLabels.code')} <span className="text-muted-ink font-mono tracking-tight">{booking?.patientProfile?.patientCode}</span></span>
              <span className="w-1 h-1 rounded-full bg-fill-strong" />
              <span>{t('detail.patientLabels.doctor')} <span className="text-muted-ink font-bold">{doctorName(booking?.doctor?.fullName)}</span></span>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-xs font-medium text-muted-foreground mb-1">{t('detail.patientLabels.bookingCode')}</span>
            <span className="text-lg font-mono font-bold text-foreground tracking-wider bg-muted px-3 py-1 rounded-xl">
              {booking?.bookingCode}
            </span>
          </div>
        </div>

        {/* Workflow Track */}
        {/* <BillingStepTrack currentStep={currentStepCode} /> */}
      </div>

      <div className="flex-1 overflow-auto p-8 pt-6">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          {/* Main List */}
          <div className="xl:col-span-8 space-y-8">
            {/* Consultation */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                  <StethoscopeIcon size={18} className="text-primary" /> {t('detail.sections.consultation')}
                </h3>
              </div>
              {consultationInvoices.length > 0 ? (
                consultationInvoices.map(inv => (
                  <InvoiceCard key={inv.id} invoice={inv} onPay={handlePay} onView={(inv) => router.push(`/receptionist/billing/${inv.id}`)} onPrintInvoice={handlePrintInvoice} onPrintTicket={handlePrintTicket} onDelete={() => deleteInvoice(inv.id, bookingId)} />
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-border bg-surface/50 p-6 flex flex-col items-center justify-center text-center">
                  <p className="text-sm font-medium text-muted-foreground mb-3">{t('detail.sections.emptyConsultation')}</p>
                  <Button size="sm" onClick={() => handleCreateInvoice(InvoiceType.CONSULTATION)} className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl">
                    <PlusIcon size={14} className="mr-2" /> {t('bookingInvoices.createNewInvoice')}
                  </Button>
                </div>
              )}
            </section>

            {/* Lab / Services */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                  <TestTubeIcon size={18} className="text-warn" /> {t('detail.sections.lab')}
                </h3>
              </div>

              {pendingLabOrders.length > 0 && (
                <div className="rounded-2xl border border-warn/25 bg-warn-soft p-5 flex items-start gap-4 mb-4">
                  <WarningCircleIcon size={24} weight="fill" className="text-warn shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-warn">
                      {t('detail.alerts.pendingLabs', { count: pendingLabOrders.length })}
                    </p>
                    <ul className="mt-2 space-y-1 mb-4">
                      {pendingLabOrders.map((order) => (
                        <li key={order.id} className="text-xs text-warn bg-card/50 w-fit px-2 py-1 rounded-lg border border-warn/25 flex items-center gap-2">
                          <span className="w-1 h-1 rounded-full bg-warn" />
                          {testName(order)}
                        </li>
                      ))}
                    </ul>
                    <Button size="sm" onClick={() => handleCreateInvoice(InvoiceType.SERVICE)} className="bg-warn hover:bg-warn/90 text-card border-0 shadow-sm rounded-xl py-4 h-9">
                      <PlusIcon size={16} className="mr-2" /> {t('detail.alerts.collectLabFees')}
                    </Button>
                  </div>
                </div>
              )}

              {labInvoices.length > 0 ? (
                labInvoices.map(inv => (
                  <InvoiceCard key={inv.id} invoice={inv} onPay={handlePay} onView={(inv) => router.push(`/receptionist/billing/${inv.id}`)} onPrintInvoice={handlePrintInvoice} onPrintTicket={handlePrintTicket} onDelete={() => deleteInvoice(inv.id, bookingId)} />
                ))
              ) : pendingLabOrders.length === 0 && (
                <div className="rounded-2xl border border-dotted border-border p-6 text-center">
                  <span className="text-muted-foreground text-sm font-medium">{t('detail.sections.emptyLab')}</span>
                </div>
              )}
            </section>

            {/* Pharmacy */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                  <PillIcon size={18} className="text-done" /> {t('detail.sections.pharmacy')}
                </h3>
              </div>
              {pharmacyInvoices.length > 0 ? (
                pharmacyInvoices.map(inv => (
                  <InvoiceCard key={inv.id} invoice={inv} onPay={handlePay} onView={(inv) => router.push(`/receptionist/billing/${inv.id}`)} onPrintInvoice={handlePrintInvoice} onPrintTicket={handlePrintTicket} onDelete={() => deleteInvoice(inv.id, bookingId)} />
                ))
              ) : booking?.status === BookingStatus.COMPLETED ? (
                <div className="rounded-2xl border border-done/25 bg-done-soft p-6 flex flex-col items-center justify-center text-center">
                  <p className="text-sm font-bold text-done mb-2">{t('detail.sections.doctorCompleted')}</p>
                  <p className="text-xs text-done mb-4 max-w-sm">{t('detail.sections.pharmacyHint')}</p>
                  <Button size="sm" onClick={() => handleCreateInvoice(InvoiceType.PHARMACY)} className="bg-done hover:bg-done/90 text-card rounded-xl">
                    <PlusIcon size={14} className="mr-2" /> {t('bookingInvoices.createNewInvoice')}
                  </Button>
                </div>
              ) : (
                <div className="rounded-2xl border border-dotted border-border p-6 text-center">
                  <span className="text-muted-foreground text-sm font-medium">{t('detail.sections.emptyPharmacy')}</span>
                </div>
              )}
            </section>
          </div>

          {/* Right Summary Sidebar */}
          <div className="xl:col-span-4 h-fit sticky top-4">
            <Card className="rounded-2xl border-border shadow-xl overflow-hidden">
              <div className="p-6 bg-foreground text-card">
                <p className="text-xs font-medium text-muted-foreground mb-2">{t('detail.summary.title')}</p>
                <div className="flex justify-between items-baseline">
                  <span className="text-3xl font-bold tracking-tight">
                    {formats.number(sumInvoices(bookingInvoices))}
                  </span>
                  <span className="text-sm font-semibold text-muted-foreground uppercase">{t('kpis.unitCurrency')}</span>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground font-medium">{t('detail.summary.totalValue')}</span>
                  <span className="text-foreground font-bold">{formats.money(sumInvoices(bookingInvoices))}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground font-medium">{t('detail.summary.paidAmount')}</span>
                  <span className="text-done font-bold">
                    {formats.money(sumInvoices(paidInvoices))}
                  </span>
                </div>
                <div className="h-px bg-muted my-2" />
                <div className="flex justify-between items-center">
                  <span className="text-foreground font-bold">{t('detail.summary.debtAmount')}</span>
                  <span className="text-xl font-bold text-warn tracking-tight">
                    {formats.money(sumInvoices(unpaidInvoices))}
                  </span>
                </div>
              </div>

              <div className="p-6 pt-0">
                <div className="p-4 rounded-xl bg-surface border border-border text-xs text-muted-foreground leading-relaxed italic">
                  {t('detail.summary.billingNote')}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Modals */}
      {selectedInvoice && (
        <PaymentModal
          isOpen={isPaymentModalOpen}
          onClose={() => {
            setPaymentModalOpen(false);
            setSelectedInvoice(null);
          }}
          invoice={selectedInvoice}
          onPaymentSubmitted={handlePaymentSubmit}
        />
      )}

      <QuickAddInvoiceModal
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
        invoiceType={quickAddType}
        pendingLabOrders={pendingLabOrders}
        onSubmit={handleQuickAddSubmit}
        isSubmitting={creatingType !== null}
        bookingId={bookingId}
      />

      {/* Hidden print area */}
      {printingContent === 'invoice' && printingInvoice && (
        <PrintableInvoice invoice={printingInvoice} />
      )}
      {printingContent === 'ticket' && printingTicketData && (
        <PrintableTicket ticket={printingTicketData} />
      )}
    </div>
  );
}
