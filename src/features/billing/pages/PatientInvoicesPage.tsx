'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { InvoiceStatus, type Invoice } from '@/features/billing/api/billing';
import { CalendarBlankIcon, CaretDownIcon, CaretUpIcon, MagnifyingGlassIcon, ReceiptIcon, SealCheckIcon } from '@phosphor-icons/react';
import { Skeleton } from '@/components/ui/skeleton';
import { useMyInvoices } from '@/features/billing/hooks/useMyInvoices';

// Subcomponents
import { PatientInvoiceStatusBadge } from '@/features/billing/components/patient/PatientInvoiceStatusBadge';
import { PatientInvoiceTypeBadge } from '@/features/billing/components/patient/PatientInvoiceTypeBadge';
import { PatientInvoiceDetails } from '@/features/billing/components/patient/PatientInvoiceDetails';

// Utilities
import { printInvoice } from '@/features/billing/utils/print-invoice';
import { useClinicProfile } from '@/features/settings/hooks/useClinicProfile';
import { useFormat } from '@/hooks/useFormat';

export default function PatientInvoicesPage() {
  const formats = useFormat();
  const t = useTranslations('patientOverview');
  const { invoices, isLoading: loading, fetchMyInvoices } = useMyInvoices();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PAID' | 'UNPAID' | 'CANCELLED'>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'CONSULTATION' | 'SERVICE' | 'PHARMACY'>('ALL');
  const [expandedInvoiceId, setExpandedInvoiceId] = useState<string | null>(null);

  useEffect(() => {
    void fetchMyInvoices({ limit: 50 });
  }, [fetchMyInvoices]);


  // Client-side filtering for zero-latency response
  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      // 1. MagnifyingGlassIcon filter
      const matchesSearch =
        inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.items.some((item) => item.itemName.toLowerCase().includes(searchTerm.toLowerCase()));

      // 2. Status filter
      let matchesStatus = true;
      if (statusFilter === 'PAID') {
        matchesStatus = inv.status === InvoiceStatus.PAID;
      } else if (statusFilter === 'UNPAID') {
        matchesStatus = [InvoiceStatus.DRAFT, InvoiceStatus.OPEN, InvoiceStatus.ISSUED].includes(inv.status);
      } else if (statusFilter === 'CANCELLED') {
        matchesStatus = inv.status === InvoiceStatus.CANCELLED;
      }

      // 3. Type filter
      let matchesType = true;
      if (typeFilter !== 'ALL') {
        matchesType = inv.invoiceType === typeFilter;
      }

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [invoices, searchTerm, statusFilter, typeFilter]);

  const toggleExpand = (id: string) => {
    setExpandedInvoiceId(expandedInvoiceId === id ? null : id);
  };

  const clinic = useClinicProfile();
  const handlePrint = (inv: Invoice) => {
    printInvoice(inv, t, clinic, formats);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {t('invoices')}
          </h1>
          <p className="text-muted-foreground font-medium">
            {t('invoicesSubtitle')}
          </p>
        </div>
      </div>

      {/* Filter and MagnifyingGlassIcon Bar */}
      <div className="bg-card rounded-2xl border border-border p-4 md:p-5 shadow-xs space-y-4">
        {/* MagnifyingGlassIcon Field */}
        <div className="relative">
          <MagnifyingGlassIcon size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder={t('filters.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-surface/50 border border-border focus:border-primary focus:bg-card rounded-xl transition-all outline-hidden text-foreground"
          />
        </div>

        {/* Filter Badges Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
          {/* Status Filters */}
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground block">
              {t('filters.statusLabel')}
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setStatusFilter('ALL')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all active:scale-[0.97] ${statusFilter === 'ALL'
                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                    : 'bg-card text-muted-ink border-border hover:bg-surface '
                  }`}
              >
                {t('filters.allStatus')}
              </button>
              <button
                onClick={() => setStatusFilter('PAID')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all active:scale-[0.97] ${statusFilter === 'PAID'
                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                    : 'bg-card text-muted-ink border-border hover:bg-surface '
                  }`}
              >
                {t('status.paid')}
              </button>
              <button
                onClick={() => setStatusFilter('UNPAID')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all active:scale-[0.97] ${statusFilter === 'UNPAID'
                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                    : 'bg-card text-muted-ink border-border hover:bg-surface '
                  }`}
              >
                {t('status.unpaid')}
              </button>
              <button
                onClick={() => setStatusFilter('CANCELLED')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all active:scale-[0.97] ${statusFilter === 'CANCELLED'
                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                    : 'bg-card text-muted-ink border-border hover:bg-surface '
                  }`}
              >
                {t('status.cancelled')}
              </button>
            </div>
          </div>

          {/* Type Filters */}
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground block">
              {t('filters.typeLabel')}
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setTypeFilter('ALL')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all active:scale-[0.97] ${typeFilter === 'ALL'
                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                    : 'bg-card text-muted-ink border-border hover:bg-surface '
                  }`}
              >
                {t('invoiceTypes.all')}
              </button>
              <button
                onClick={() => setTypeFilter('CONSULTATION')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all active:scale-[0.97] ${typeFilter === 'CONSULTATION'
                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                    : 'bg-card text-muted-ink border-border hover:bg-surface '
                  }`}
              >
                {t('invoiceTypes.consultation')}
              </button>
              <button
                onClick={() => setTypeFilter('SERVICE')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all active:scale-[0.97] ${typeFilter === 'SERVICE'
                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                    : 'bg-card text-muted-ink border-border hover:bg-surface '
                  }`}
              >
                {t('invoiceTypes.service')}
              </button>
              <button
                onClick={() => setTypeFilter('PHARMACY')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all active:scale-[0.97] ${typeFilter === 'PHARMACY'
                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                    : 'bg-card text-muted-ink border-border hover:bg-surface '
                  }`}
              >
                {t('invoiceTypes.pharmacy')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main List */}
      {loading ? (
        <div className="bg-card rounded-2xl border border-border p-5 space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredInvoices.length === 0 ? (
        <div className="bg-card rounded-2xl border border-border p-12 text-center flex flex-col items-center gap-4">
          <div className="w-16 h-16 bg-surface rounded-xl flex items-center justify-center">
            <ReceiptIcon size={32} className="text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-base font-bold text-foreground uppercase tracking-tight">
              {t('noInvoices')}
            </h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-[280px]">
              {t('noInvoicesDesc')}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Desktop Table View */}
          <div className="hidden md:block bg-card rounded-2xl border border-border overflow-x-auto shadow-xs">
            <table className="w-full text-left">
              <thead className="bg-surface/50">
                <tr className="border-0">
                  <th className="whitespace-nowrap px-4 py-3 font-medium text-muted-foreground text-xs h-11">
                    {t('invoiceNumber')}
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium text-muted-foreground text-xs h-11">
                    {t('date')}
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium text-muted-foreground text-xs h-11">
                    {t('service')}
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium text-muted-foreground text-xs h-11">
                    {t('status.label')}
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium text-muted-foreground text-xs h-11 text-right">
                    {t('total')}
                  </th>
                  <th className="w-12 px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredInvoices.map((inv) => (
                  <React.Fragment key={inv.id}>
                    <tr
                      onClick={() => toggleExpand(inv.id)}
                      className="hover:bg-surface/30 transition-colors cursor-pointer group"
                    >
                      <td className="px-4 py-4.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-soft rounded-xl flex items-center justify-center text-primary">
                            <SealCheckIcon size={18} />
                          </div>
                          <span className="font-bold text-foreground tabular-nums whitespace-nowrap">
                            #{inv.invoiceNumber}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4.5 font-semibold text-muted-foreground text-xs tabular-nums">
                        <div className="flex items-center gap-2">
                          <CalendarBlankIcon size={13} className="text-muted-foreground" />
                          {formats.date(inv.createdAt)}
                        </div>
                      </td>
                      <td className="px-4 py-4.5">
                        <div className="flex items-center gap-2">
                          <PatientInvoiceTypeBadge type={inv.invoiceType} />
                          <span className="text-xs font-bold text-muted-ink truncate max-w-[200px]">
                            {inv.items?.[0]?.itemName ?? t('defaults.serviceName')}
                          </span>
                          {inv.items.length > 1 && (
                            <span className="text-xs text-muted-foreground font-medium">
                              +{inv.items.length - 1}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4.5">
                        <PatientInvoiceStatusBadge status={inv.status} />
                      </td>
                      <td className="px-4 py-4.5 text-right font-bold tabular-nums whitespace-nowrap text-foreground">
                        {formats.money(inv.totalAmount)}
                      </td>
                      <td className="px-4 py-4.5 text-right">
                        {expandedInvoiceId === inv.id ? (
                          <CaretUpIcon size={16} className="text-muted-foreground group-hover:text-muted-ink transition-colors" />
                        ) : (
                          <CaretDownIcon size={16} className="text-muted-foreground group-hover:text-muted-ink transition-colors" />
                        )}
                      </td>
                    </tr>
                    {expandedInvoiceId === inv.id && (
                      <tr className="bg-surface/20">
                        <td colSpan={6} className="px-6 py-4 border-t-0">
                          <PatientInvoiceDetails inv={inv} onPrint={handlePrint} />
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-3">
            {filteredInvoices.map((inv) => (
              <div
                key={inv.id}
                onClick={() => toggleExpand(inv.id)}
                className="bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-3.5 transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8.5 h-8.5 bg-soft rounded-lg flex items-center justify-center text-primary shrink-0">
                      <ReceiptIcon size={16} />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground leading-none">
                      #{inv.invoiceNumber}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <PatientInvoiceStatusBadge status={inv.status} />
                    {expandedInvoiceId === inv.id ? (
                      <CaretUpIcon size={14} className="text-muted-foreground" />
                    ) : (
                      <CaretDownIcon size={14} className="text-muted-foreground" />
                    )}
                  </div>
                </div>

                <div className="space-y-2 px-0.5">
                  <div className="flex">
                    <PatientInvoiceTypeBadge type={inv.invoiceType} />
                  </div>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-xs font-bold text-muted-ink truncate">
                      {inv.items?.[0]?.itemName ?? t('defaults.serviceName')}
                    </span>
                    {inv.items.length > 1 && (
                      <span className="text-xs text-muted-foreground font-semibold shrink-0">
                        +{inv.items.length - 1}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border text-xs">
                  <div className="flex items-center gap-1.5 text-muted-foreground font-semibold tabular-nums">
                    <CalendarBlankIcon size={12} />
                    {formats.date(inv.createdAt)}
                  </div>
                  <p className="font-bold text-foreground tabular-nums">
                    {formats.money(inv.totalAmount)}
                  </p>
                </div>

                {expandedInvoiceId === inv.id && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="pt-3 border-t border-border animate-in fade-in duration-200"
                  >
                    <PatientInvoiceDetails inv={inv} onPrint={handlePrint} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
