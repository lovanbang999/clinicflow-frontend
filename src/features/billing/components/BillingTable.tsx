'use client';

import { useRouter } from 'next/navigation';
import { InvoiceStatusBadge } from '@/features/billing/components/InvoiceStatusBadge';
import { Invoice, InvoiceType } from '@/features/billing/api/billing';
import { Skeleton } from '@/components/ui/skeleton';
import { EyeIcon, MagnifyingGlassIcon, StethoscopeIcon, TestTubeIcon, PillIcon } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import { useFormat } from '@/hooks/useFormat';
import { useDoctorName } from '@/hooks/useDoctorName';

interface BillingTableProps {
  invoices: Invoice[];
  loading: boolean;
  basePath?: string;
  tPath?: string;
}

export function BillingTable({ 
  invoices, 
  loading, 
  basePath = '/receptionist/billing',
  tPath = 'receptionistBilling'
}: BillingTableProps) {
  const doctorName = useDoctorName();
  const formats = useFormat();
  const router = useRouter();
  const tNamespace = tPath as 'receptionistBilling' | 'adminInvoices';
  const t = useTranslations(tNamespace);
  const tTypes = useTranslations(`${tNamespace}.bookingInvoices.types` as 'receptionistBilling.bookingInvoices.types' | 'adminInvoices.bookingInvoices.types');


  const InvoiceTypeBadge = ({ type }: { type: InvoiceType }) => {
    const config: Record<InvoiceType, { label: string; className: string; icon: React.ReactNode }> = {
      [InvoiceType.CONSULTATION]: {
        label: tTypes('CONSULTATION'),
        className: 'bg-soft text-primary border border-primary/25',
        icon: <StethoscopeIcon size={12} />,
      },
      [InvoiceType.SERVICE]: {
        label: tTypes('SERVICE'),
        className: 'bg-lab-soft text-lab border border-lab/25',
        icon: <TestTubeIcon size={12} />,
      },
      [InvoiceType.PHARMACY]: {
        label: tTypes('PHARMACY'),
        className: 'bg-done-soft text-done border border-done/25',
        icon: <PillIcon size={12} />,
      },
    };

    const { label, className, icon } = config[type] ?? {
      label: type,
      className: 'bg-surface text-muted-ink',
      icon: null,
    };

    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${className}`}>
        {icon}
        {label}
      </span>
    );
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-muted-foreground bg-surface/80">
          <tr>
            <th className="px-6 py-4 font-semibold">{t('table.invoiceNumber')}</th>
            <th className="px-6 py-4 font-semibold">{t('table.patientDoctor')}</th>
            <th className="px-6 py-4 font-semibold">{t('table.type')}</th>
            <th className="px-6 py-4 font-semibold">{t('table.status')}</th>
            <th className="px-6 py-4 font-semibold text-right">{t('table.total')}</th>
            <th className="px-6 py-4 font-semibold text-center">{t('table.actions')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={i}>
                <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
                <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
                <td className="px-6 py-4"><Skeleton className="h-5 w-20 rounded-full" /></td>
                <td className="px-6 py-4"><Skeleton className="h-6 w-20" /></td>
                <td className="px-6 py-4 text-right"><Skeleton className="h-4 w-20 ml-auto" /></td>
                <td className="px-6 py-4 text-center"><Skeleton className="h-8 w-8 rounded-lg mx-auto" /></td>
              </tr>
            ))
          ) : invoices.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-10 text-center text-muted-foreground">
                <div className="flex flex-col items-center justify-center">
                  <MagnifyingGlassIcon size={32} className="text-muted-foreground mb-2" />
                  <p>{t('table.empty')}</p>
                </div>
              </td>
            </tr>
          ) : (
            invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-surface/50 transition-colors">
                <td className="px-6 py-4">
                  <p className="font-semibold text-foreground cursor-pointer hover:underline hover:text-primary" onClick={() => router.push(`${basePath}/${inv.id}`)}>{inv.invoiceNumber}</p>
                  <p className="text-xs text-muted-foreground">
                    {formats.dateTime(inv.createdAt)}
                  </p>
                </td>
                <td className="px-6 py-4">
                  <p className="font-medium text-foreground">
                    {inv.booking?.patientProfile?.fullName || t('table.unknown')}
                    {inv.booking?.patientProfile?.patientCode && ` (${inv.booking.patientProfile.patientCode})`}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {doctorName(inv.booking?.doctor?.fullName) || t('table.unknown')}
                  </p>
                </td>
                <td className="px-6 py-4">
                  <InvoiceTypeBadge type={inv.invoiceType} />
                </td>
                <td className="px-6 py-4">
                  <InvoiceStatusBadge status={inv.status} />
                </td>
                <td className="px-6 py-4 text-right font-medium text-primary">
                  {formats.money(Number(inv.totalAmount || 0))}
                </td>
                <td className="px-6 py-4 text-center">
                  <button
                    onClick={() => router.push(`${basePath}/${inv.id}`)}
                    className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-soft text-primary hover:bg-soft cursor-pointer transition-colors"
                    title={t('table.viewDetails')}
                  >
                    <EyeIcon size={18} />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
