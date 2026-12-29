'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { type LabOrder } from '@/features/lab/api/lab-orders';
import { usePendingLabOrders } from '@/features/lab/hooks/useLabOrders';
import { LabResultModal } from '@/features/lab/components/results/LabResultModal';
import { SpinnerIcon, FlaskIcon, CheckCircleIcon, ClockIcon } from '@phosphor-icons/react';
import { usePermissions } from '@/lib/auth/usePermissions';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { useTestName } from '@/hooks/useTestName';

export default function ReceptionistLabsPage() {
  const formats = useFormat();
  const t = useTranslations('receptionistLabs');
  const testName = useTestName();
  const doctorName = useDoctorName();
  const canEnterResults = usePermissions()('result.write');
  const { orders, isLoading, refetch } = usePendingLabOrders(true);

  // Modal State
  const [selectedOrder, setSelectedOrder] = useState<LabOrder | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = (order: LabOrder) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setSelectedOrder(null);
    setIsModalOpen(false);
  };

  const handleResultAdded = () => {
    handleCloseModal();
    refetch(); // reload
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-surface/50">
      <div className="flex-1 overflow-y-auto w-full p-8">
        
        <div className="mb-6 flex items-center gap-3">
          <div className="w-12 h-12 bg-soft text-primary rounded-xl flex items-center justify-center">
            <FlaskIcon size={28} weight="fill" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{t('title')}</h1>
            <p className="text-muted-foreground text-sm">{t('subtitle')}</p>
          </div>
        </div>

        <div className="bg-card border border-border shadow-sm rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-surface/50 border-b border-border">
                  <th className="px-6 py-4 font-semibold text-muted-ink">{t('columns.time')}</th>
                  <th className="px-6 py-4 font-semibold text-muted-ink">{t('columns.patient')}</th>
                  <th className="px-6 py-4 font-semibold text-muted-ink">{t('columns.testName')}</th>
                  <th className="px-6 py-4 font-semibold text-muted-ink">{t('columns.doctor')}</th>
                  <th className="px-6 py-4 font-semibold text-muted-ink">{t('columns.status')}</th>
                  {canEnterResults && (
                    <th className="px-6 py-4 font-semibold text-muted-ink text-right">{t('columns.actions')}</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading && orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                      <SpinnerIcon size={32} className="animate-spin text-primary mx-auto mb-2" />
                      {t('loading')}
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                      {t('empty')}
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => {
                    const patient = order.patientProfile;
                    const b = order.booking;
                    return (
                      <tr key={order.id} className="hover:bg-surface/50 transition-colors">
                        <td className="px-6 py-4 text-muted-ink">
                          {formats.dateTime(order.orderedAt)}
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-bold text-foreground">{patient?.fullName}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{b?.bookingCode}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-bold text-foreground">{testName(order)}</p>
                          {order.testDescription && (
                            <p className="text-xs text-muted-foreground mt-0.5">{order.testDescription}</p>
                          )}
                        </td>
                        <td className="px-6 py-4 text-muted-ink font-medium">
                          {doctorName(b?.doctor?.fullName)}
                        </td>
                        <td className="px-6 py-4">
                          {order.status === 'PENDING' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-warn-soft text-warn border border-warn/25">
                              <ClockIcon size={14} /> {t('status.pending')}
                            </span>
                          ) : order.status === 'PAID' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-done-soft text-done border border-done/25">
                              <CheckCircleIcon size={14} /> {t('status.paid')}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-soft text-primary border border-primary/25">
                              <SpinnerIcon size={14} className="animate-spin" /> {t('status.inProgress')}
                            </span>
                          )}
                        </td>
                        {canEnterResults && (
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleOpenModal(order)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold rounded-lg shadow-sm transition-colors cursor-pointer"
                          >
                            <CheckCircleIcon size={18} />
                            {t('actions.enterResult')}
                          </button>
                        </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {selectedOrder && (
          <LabResultModal
            isOpen={isModalOpen}
            order={selectedOrder}
            onClose={handleCloseModal}
            onSuccess={handleResultAdded}
          />
        )}
      </div>
    </div>
  );
}
