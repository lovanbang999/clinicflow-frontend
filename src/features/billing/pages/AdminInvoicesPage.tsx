'use client';

import { useTranslations } from 'next-intl';
import { useAdminInvoices } from '@/features/billing/hooks/useAdminInvoices';
import { BillingTable } from '@/features/billing/components/BillingTable';
import { InvoiceStatus, InvoiceType, billingApi } from '@/features/billing/api/billing';
import { 
  MagnifyingGlassIcon,
  XIcon,
  CalendarIcon,
  DownloadSimpleIcon,
} from '@phosphor-icons/react';
import { useState, useCallback } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from 'sonner';
import { downloadBlob, getExportDateStamp } from '@/lib/utils/download';

export default function AdminInvoicesPage() {
  const t = useTranslations('adminInvoices');
  const tCommon = useTranslations('receptionistBilling');
  
  const { 
    invoices, 
    pagination,
    loading, 
    params, 
    updateFilters,
    goToPage 
  } = useAdminInvoices();

  const [searchTerm, setSearchTerm] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const hasActiveFilters = !!(params.status || params.invoiceType || params.startDate || params.endDate);

  const handleExportCsv = useCallback(async () => {
    setIsExporting(true);
    try {
      const data = await billingApi.exportInvoices({
        status: params.status,
        invoiceType: params.invoiceType,
        startDate: params.startDate,
        endDate: params.endDate,
        search: searchTerm || undefined,
      });

      const blob = new Blob([data], { type: 'text/csv' });
      downloadBlob(blob, `invoices_${getExportDateStamp()}.csv`);
      toast.success(t('export.success'));
    } catch {
      toast.error(t('export.error'));
    } finally {
      setIsExporting(false);
    }
  }, [params, searchTerm, t]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('title')}</h1>
          <p className="text-muted-foreground">{t('subtitle')}</p>
        </div>

        {/* Export CSV */}
        <button
          onClick={handleExportCsv}
          disabled={isExporting}
          className="flex items-center gap-2 px-4 py-2 bg-done text-card text-sm font-semibold rounded-xl hover:bg-done/90 transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {isExporting ? (
            <span className="size-4 rounded-full border-2 border-card/30 border-t-card animate-spin" />
          ) : (
            <DownloadSimpleIcon size={17} />
          )}
          {t('export.button')}
        </button>
      </div>

      {/* Filters & Search */}
      <div className="bg-card rounded-2xl p-4 border border-border shadow-sm space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder={tCommon('searchPlaceholder')}
              className="w-full pl-10 pr-4 py-2 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Date From */}
            <div className="relative flex items-center">
              <CalendarIcon size={16} className="absolute left-3 text-muted-foreground pointer-events-none" />
              <input
                type="date"
                title={t('filter.dateFrom')}
                value={params.startDate ?? ''}
                onChange={(e) => updateFilters({ startDate: e.target.value || undefined })}
                className="pl-9 pr-3 py-2 text-sm border border-border rounded-xl bg-surface focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all text-muted-ink cursor-pointer"
              />
            </div>

            <span className="text-muted-foreground text-sm">—</span>

            {/* Date To */}
            <div className="relative flex items-center">
              <CalendarIcon size={16} className="absolute left-3 text-muted-foreground pointer-events-none" />
              <input
                type="date"
                title={t('filter.dateTo')}
                value={params.endDate ?? ''}
                onChange={(e) => updateFilters({ endDate: e.target.value || undefined })}
                className="pl-9 pr-3 py-2 text-sm border border-border rounded-xl bg-surface focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all text-muted-ink cursor-pointer"
              />
            </div>

            {/* Status filter */}
            <Select 
              value={params.status || "ALL"} 
              onValueChange={(val) => updateFilters({ status: val === "ALL" ? undefined : val as InvoiceStatus })}
            >
              <SelectTrigger size="sm" className="w-[160px] bg-surface border-border rounded-xl cursor-pointer h-9">
                <SelectValue placeholder={tCommon('filter.all')} />
              </SelectTrigger>
              <SelectContent position='popper' align='end'>
                <SelectItem value="ALL">{tCommon('filter.all')}</SelectItem>
                {Object.values(InvoiceStatus).map(status => (
                  <SelectItem key={status} value={status}>{tCommon(`filter.${status.toLowerCase() as Lowercase<InvoiceStatus>}`)}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Invoice type filter */}
            <Select 
              value={params.invoiceType || "ALL"} 
              onValueChange={(val) => updateFilters({ invoiceType: val === "ALL" ? undefined : val as InvoiceType })}
            >
              <SelectTrigger size="sm" className="w-[160px] bg-surface border-border rounded-xl cursor-pointer h-9">
                <SelectValue placeholder={t('filter.typePlaceholder')} />
              </SelectTrigger>
              <SelectContent position='popper' align='end'>
                <SelectItem value="ALL">{t('filter.typePlaceholder')}</SelectItem>
                <SelectItem value={InvoiceType.CONSULTATION}>{tCommon('bookingInvoices.types.CONSULTATION')}</SelectItem>
                <SelectItem value={InvoiceType.SERVICE}>{tCommon('bookingInvoices.types.SERVICE')}</SelectItem>
                <SelectItem value={InvoiceType.PHARMACY}>{tCommon('bookingInvoices.types.PHARMACY')}</SelectItem>
              </SelectContent>
            </Select>

            {hasActiveFilters && (
              <button 
                onClick={() => updateFilters({ status: undefined, invoiceType: undefined, startDate: undefined, endDate: undefined })}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
              >
                <XIcon size={14} />
                {t('filter.clear')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <BillingTable 
          invoices={invoices} 
          loading={loading} 
          basePath="/admin/invoices"
          tPath="adminInvoices"
        />
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-2">
        <p className="text-xs text-muted-foreground">
          {t('pagination.showing', { 
            start: Math.min(((params.page || 1) - 1) * (pagination.limit || 20) + 1, pagination.total || 0),
            end: Math.min((params.page || 1) * (pagination.limit || 20), pagination.total || 0),
            total: pagination.total || 0
          })}
        </p>
        <div className="flex items-center gap-2">
          <button 
            disabled={params.page === 1}
            onClick={() => goToPage((params.page || 1) - 1)}
            className="px-4 py-2 border border-border rounded-xl disabled:opacity-50 hover:bg-surface transition-colors text-xs font-medium cursor-pointer"
          >
            {t('pagination.previous')}
          </button>
          <button 
            disabled={(params.page || 1) >= pagination.totalPages}
            onClick={() => goToPage((params.page || 1) + 1)}
            className="px-4 py-2 border border-border rounded-xl disabled:opacity-50 hover:bg-surface transition-colors text-xs font-medium cursor-pointer"
          >
            {t('pagination.next')}
          </button>
        </div>
      </div>
    </div>
  );
}
