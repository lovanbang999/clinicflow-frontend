'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import {
  CurrencyCircleDollarIcon,
  UsersIcon,
  CheckCircleIcon,
  ReceiptIcon,
  ChartLineUpIcon,
  CaretDownIcon,
  FileCsvIcon,
  PrinterIcon,
  StethoscopeIcon,
  FlaskIcon,
  PillIcon,
} from '@phosphor-icons/react';
import { DateRange } from 'react-day-picker';
import { subDays, endOfDay, startOfDay, startOfWeek, startOfMonth } from 'date-fns';

import { 
  useReceptionistOverview, 
  useReceptionistRevenueTrend, 
  useReceptionistOperationalStats 
} from '@/features/analytics/hooks/useReceptionistAnalytics';
import { AdminKpiCard } from '@/features/analytics/components/admin/AdminKpiCard';
import { AdminRevenueTrendChart } from '@/features/analytics/components/admin/AdminRevenueTrendChart';
import { AdminAppointmentStatusChart } from '@/features/analytics/components/admin/AdminAppointmentStatusChart';
import { AdminTopServices } from '@/features/analytics/components/admin/AdminTopServices';
import { DateRangePicker } from '@/components/shared/DateRangePicker';
import { Skeleton } from '@/components/ui/skeleton';
import { downloadCsv, getExportDateStamp, toCsvRow } from '@/lib/utils/download';
import { usePermissions } from '@/lib/auth/usePermissions';
import { useFormat } from '@/hooks/useFormat';

const IN_CLINIC_STATUSES = ['CHECKED_IN', 'IN_PROGRESS', 'AWAITING_RESULTS'];

export default function ReceptionistReportsPage() {
  const formats = useFormat();
  const t = useTranslations('receptionistReports');
  // The front desk sees the visits, the money is for the cashier
  const canSeeMoney = usePermissions()('report.cashdesk');

  // Default to last 7 days (this week)
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>({
    from: startOfDay(subDays(new Date(), 6)),
    to: endOfDay(new Date()),
  });

  const [activePeriod, setActivePeriod] = React.useState<'today' | 'week' | 'month' | 'custom'>('week');
  const [exportDropdownOpen, setExportDropdownOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  const apiRange = React.useMemo(() => ({
    from: dateRange?.from?.toISOString(),
    to: dateRange?.to?.toISOString(),
  }), [dateRange]);

  const { data: overview, loading: loadingOverview } = useReceptionistOverview(apiRange, canSeeMoney);
  const { data: revenueTrend, loading: loadingTrend } = useReceptionistRevenueTrend(apiRange, canSeeMoney);
  const { data: operational, loading: loadingOps } = useReceptionistOperationalStats(apiRange);

  // Close dropdown on click outside
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setExportDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePeriodChange = (period: 'today' | 'week' | 'month') => {
    setActivePeriod(period);
    const now = new Date();
    if (period === 'today') {
      setDateRange({
        from: startOfDay(now),
        to: endOfDay(now),
      });
    } else if (period === 'week') {
      setDateRange({
        from: startOfWeek(now, { weekStartsOn: 1 }),
        to: endOfDay(now),
      });
    } else if (period === 'month') {
      setDateRange({
        from: startOfMonth(now),
        to: endOfDay(now),
      });
    }
  };

  const handleExportCSV = () => {
    if (!overview) return;

    const rows = [
      [t('csvReport.header'), ''],
      [t('csvReport.period'), `${dateRange?.from ? formats.date(dateRange.from) : ''} - ${dateRange?.to ? formats.date(dateRange.to) : ''}`],
      [t('csvReport.totalRevenue'), overview.totalRevenue || 0],
      [t('csvReport.checkIns'), overview.checkIns || 0],
      [t('csvReport.newPatients'), overview.newPatients || 0],
      [t('csvReport.pendingInvoices'), overview.pendingInvoices || 0],
      ['', ''],
      [t('csvReport.revenueByCategory'), ''],
      [t('csvReport.consultation'), overview.revenueByCategory?.CONSULTATION || 0],
      [t('csvReport.service'), overview.revenueByCategory?.SERVICE || 0],
      [t('csvReport.pharmacy'), overview.revenueByCategory?.PHARMACY || 0],
      ['', ''],
      [t('csvReport.revenueByPaymentMethod'), ''],
    ];

    operational?.paymentMethods?.forEach((pm) => {
      rows.push([pm.label, `${pm.value || 0} ${t('csvReport.transactionSuffix', { count: pm.count || 0 })}`]);
    });

    rows.push(['', '']);
    rows.push([t('csvReport.topServices'), '']);
    rows.push([t('csvReport.serviceName'), t('csvReport.bookings'), t('csvReport.estRevenue')]);
    
    operational?.topServices?.forEach((s) => {
      rows.push([s.name, s.count, s.revenue || 0]);
    });

    downloadCsv(
      rows.map(toCsvRow).join('\n'),
      `${t('csvReport.filename')}_${getExportDateStamp()}.csv`,
    );
    setExportDropdownOpen(false);
  };

  const handlePrintPDF = () => {
    window.print();
    setExportDropdownOpen(false);
  };

  return (
    <div className="px-8 py-6 space-y-6 mx-auto bg-surface min-h-screen relative">
      
      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          aside, nav, header, button, .no-print, [role="tablist"], .DateRangePicker {
            display: none !important;
          }
          body, .min-h-screen, main, #main-content {
            background: white !important;
            color: black !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
          }
          .px-8 {
            padding-left: 0 !important;
            padding-right: 0 !important;
          }
          .print-header {
            display: block !important;
            margin-bottom: 2rem;
            border-bottom: 2px solid #e2e8f0;
            padding-bottom: 1rem;
          }
          .bg-white {
            border: 1px solid #e2e8f0 !important;
            box-shadow: none !important;
            page-break-inside: avoid;
          }
          .grid {
            display: grid !important;
            grid-template-cols: repeat(2, 1fr) !important;
            gap: 1.5rem !important;
          }
          .lg\\:grid-cols-3 {
            grid-template-cols: 1fr !important;
          }
          .lg\\:grid-cols-4 {
            grid-template-cols: repeat(4, 1fr) !important;
          }
        }
      `}</style>

      {/* Hidden print header */}
      <div className="hidden print-header text-center">
        <h2 className="text-2xl font-bold text-foreground">{t('print.clinicName')}</h2>
        <p className="text-xs text-muted-foreground mt-1">{t('print.systemName')}</p>
        <p className="text-sm font-semibold text-foreground mt-4 uppercase">{t('print.reportTitle')}</p>
        <p className="text-xs text-muted-foreground mt-1">
          {t('print.period')} {dateRange?.from ? formats.date(dateRange.from) : ''} - {dateRange?.to ? formats.date(dateRange.to) : ''}
        </p>
      </div>

      {/* Page Header (Hidden on Print) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-soft text-primary flex items-center justify-center border border-primary/25 shadow-sm">
            <ChartLineUpIcon size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground leading-tight">{t('title')}</h1>
            <p className="text-xs text-muted-foreground font-medium">{t('subtitle')}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Quick Period Selectors */}
          <div className="flex items-center gap-1 bg-muted/80 p-1 rounded-xl border border-border">
            <button
              onClick={() => handlePeriodChange('today')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activePeriod === 'today'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-ink hover:text-foreground hover:bg-surface'
              }`}
            >
              {t('periods.today')}
            </button>
            <button
              onClick={() => handlePeriodChange('week')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activePeriod === 'week'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-ink hover:text-foreground hover:bg-surface'
              }`}
            >
              {t('periods.week')}
            </button>
            <button
              onClick={() => handlePeriodChange('month')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activePeriod === 'month'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-ink hover:text-foreground hover:bg-surface'
              }`}
            >
              {t('periods.month')}
            </button>
          </div>

          <DateRangePicker 
            date={dateRange} 
            setDate={(range) => {
              setDateRange(range);
              setActivePeriod('custom');
            }} 
          />

          {/* Export Dropdown */}
          {canSeeMoney && <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
              className="flex items-center gap-2 h-10 px-4 rounded-xl border border-border bg-card text-muted-ink hover:bg-surface transition-colors font-bold text-xs shadow-sm cursor-pointer"
            >
              <span>{t('export.button')}</span>
              <CaretDownIcon size={14} />
            </button>

            {exportDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-border bg-card shadow-xl py-1.5 z-50 animate-in fade-in-50 slide-in-from-top-1">
                <button
                  onClick={handleExportCSV}
                  className="w-full text-left px-4 py-2 text-xs font-bold text-muted-ink hover:bg-surface flex items-center gap-2.5 cursor-pointer"
                >
                  <FileCsvIcon size={16} className="text-done" />
                  <span>{t('export.csv')}</span>
                </button>
                <button
                  onClick={handlePrintPDF}
                  className="w-full text-left px-4 py-2 text-xs font-bold text-muted-ink hover:bg-surface flex items-center gap-2.5 cursor-pointer"
                >
                  <PrinterIcon size={16} className="text-primary" />
                  <span>{t('export.pdf')}</span>
                </button>
              </div>
            )}
          </div>}
        </div>
      </div>

      {/* KPI Row */}
      {canSeeMoney && <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loadingOverview ? (
          [1, 2, 3, 4].map((i) => (
             <div key={i} className="bg-card rounded-2xl border border-border p-5 space-y-3">
              <Skeleton className="h-10 w-10 rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-7 w-1/2" />
            </div>
          ))
        ) : (
          <>
            <AdminKpiCard
              icon={CurrencyCircleDollarIcon}
              iconBg="bg-soft"
              iconColor="text-primary"
              title={t('kpis.revenue')}
              value={formats.shortMoney(overview?.totalRevenue || 0)}
              sub={t('kpis.revenueSub')}
            />
            <AdminKpiCard
              icon={CheckCircleIcon}
              iconBg="bg-done-soft"
              iconColor="text-done"
              title={t('kpis.checkIns')}
              value={formats.number(overview?.checkIns || 0)}
              sub={t('kpis.checkInsSub')}
            />
            <AdminKpiCard
              icon={UsersIcon}
              iconBg="bg-warn-soft"
              iconColor="text-warn"
              title={t('kpis.newPatients')}
              value={formats.number(overview?.newPatients || 0)}
              sub={t('kpis.newPatientsSub')}
            />
            <AdminKpiCard
              icon={ReceiptIcon}
              iconBg="bg-destructive-soft"
              iconColor="text-destructive"
              title={t('kpis.pendingInvoices')}
              value={formats.number(overview?.pendingInvoices || 0)}
              sub={t('kpis.pendingInvoicesSub')}
            />
          </>
        )}
      </div>}

      <div className={canSeeMoney ? 'space-y-6' : 'grid grid-cols-1 lg:grid-cols-2 gap-6'}>
      {/* Charts Row (Hidden on print or configured carefully) */}
      <div className={`grid grid-cols-1 gap-6 items-stretch no-print ${canSeeMoney ? 'lg:grid-cols-3' : ''}`}>
        {canSeeMoney && <div className="lg:col-span-2 h-full">
          <AdminRevenueTrendChart 
            data={revenueTrend} 
            loading={loadingTrend} 
            isExternalRange={true}
            chartHeight="h-full min-h-[350px]"
          />
        </div>}
        
        <div className="h-full">
           <AdminAppointmentStatusChart 
            overview={(() => {
              if (!operational || !operational.appointmentStatuses) return null;
              
              const total = operational.appointmentStatuses.reduce((acc, curr) => acc + curr.value, 0);
              const completed = operational.appointmentStatuses.find(s => s.label === 'COMPLETED')?.value || 0;
              const upcoming = operational.appointmentStatuses.reduce((acc, curr) => 
                (curr.label === 'CONFIRMED' || curr.label === 'PENDING') ? acc + curr.value : acc, 0
              );
              const cancelled = operational.appointmentStatuses
                .filter(s => s.label === 'CANCELLED' || s.label === 'NO_SHOW')
                .reduce((acc, s) => acc + s.value, 0);
              
              const safeDiv = (n: number, d: number) => (d > 0 ? Math.round((n / d) * 100) : 0);
              
              return {
                total,
                completed,
                upcoming,
                cancelled,
                inProgress: operational.appointmentStatuses
                  .filter(s => IN_CLINIC_STATUSES.includes(s.label))
                  .reduce((acc, s) => acc + s.value, 0),
                completedPct: safeDiv(completed, total),
                upcomingPct: safeDiv(upcoming, total),
                cancelledPct: safeDiv(cancelled, total),
              };
            })()} 
            loading={loadingOps} 
          />
        </div>
      </div>

      {/* Bottom Insights */}
      <div className={`grid grid-cols-1 gap-6 items-stretch ${canSeeMoney ? 'lg:grid-cols-3' : ''}`}>
         
         {canSeeMoney && <>
         {/* Revenue Categories Section */}
         <div className="bg-card rounded-2xl border border-border p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-foreground mb-1">{t('categories.title')}</h3>
              <p className="text-xs text-muted-foreground mb-6 font-medium">{t('categories.subtitle')}</p>
              
              {loadingOverview ? (
                <div className="space-y-6">
                  {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Consultation */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="size-9 rounded-xl bg-soft border border-primary/25 flex items-center justify-center text-primary">
                          <StethoscopeIcon size={18} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-foreground">{t('categories.consultation')}</p>
                          <p className="text-xs text-muted-foreground font-medium">{t('categories.consultationSub')}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-foreground">{formats.shortMoney(overview?.revenueByCategory?.CONSULTATION || 0)}</p>
                        <p className="text-xs text-muted-foreground font-semibold">
                          {Math.round(((overview?.revenueByCategory?.CONSULTATION || 0) / (overview?.totalRevenue || 1)) * 100)}%
                        </p>
                      </div>
                    </div>
                    <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary rounded-full transition-all duration-500" 
                        style={{ width: `${Math.min(100, Math.round(((overview?.revenueByCategory?.CONSULTATION || 0) / (overview?.totalRevenue || 1)) * 100))}%` }} 
                      />
                    </div>
                  </div>

                  {/* Service */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="size-9 rounded-xl bg-done-soft border border-done/25 flex items-center justify-center text-done">
                          <FlaskIcon size={18} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-foreground">{t('categories.service')}</p>
                          <p className="text-xs text-muted-foreground font-medium">{t('categories.serviceSub')}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-foreground">{formats.shortMoney(overview?.revenueByCategory?.SERVICE || 0)}</p>
                        <p className="text-xs text-muted-foreground font-semibold">
                          {Math.round(((overview?.revenueByCategory?.SERVICE || 0) / (overview?.totalRevenue || 1)) * 100)}%
                        </p>
                      </div>
                    </div>
                    <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-done rounded-full transition-all duration-500" 
                        style={{ width: `${Math.min(100, Math.round(((overview?.revenueByCategory?.SERVICE || 0) / (overview?.totalRevenue || 1)) * 100))}%` }} 
                      />
                    </div>
                  </div>

                  {/* Pharmacy */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="size-9 rounded-xl bg-destructive-soft border border-destructive/25 flex items-center justify-center text-destructive">
                          <PillIcon size={18} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-foreground">{t('categories.pharmacy')}</p>
                          <p className="text-xs text-muted-foreground font-medium">{t('categories.pharmacySub')}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-foreground">{formats.shortMoney(overview?.revenueByCategory?.PHARMACY || 0)}</p>
                        <p className="text-xs text-muted-foreground font-semibold">
                          {Math.round(((overview?.revenueByCategory?.PHARMACY || 0) / (overview?.totalRevenue || 1)) * 100)}%
                        </p>
                      </div>
                    </div>
                    <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-destructive rounded-full transition-all duration-500" 
                        style={{ width: `${Math.min(100, Math.round(((overview?.revenueByCategory?.PHARMACY || 0) / (overview?.totalRevenue || 1)) * 100))}%` }} 
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
         </div>

         {/* Payment Methods Section */}
         <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
            <h3 className="text-base font-bold text-foreground mb-1">{t('charts.paymentMethods')}</h3>
            <p className="text-xs text-muted-foreground mb-6 font-medium">{t('charts.paymentMethodsSub')}</p>
            
            {loadingOps ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full rounded-xl" />)}
              </div>
            ) : (
              <div className="space-y-4">
                {operational?.paymentMethods?.map((pm, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 rounded-xl border border-border bg-surface/50 hover:bg-surface transition-colors">
                    <div className="flex items-center gap-3">
                       <div className="size-8 rounded-lg bg-card border border-border flex items-center justify-center text-muted-ink font-bold text-xs">
                          {pm.label.split('_')[0]}
                       </div>
                       <div>
                          <p className="text-sm font-bold text-foreground">{pm.label}</p>
                          <p className="text-xs text-muted-foreground font-medium">{pm.count} {t('charts.transactions')}</p>
                       </div>
                    </div>
                    <div className="text-right">
                       <p className="text-sm font-bold text-foreground">{formats.shortMoney(pm.value)}</p>
                    </div>
                  </div>
                ))}
                {(!operational?.paymentMethods || operational.paymentMethods.length === 0) && (
                   <div className="py-12 text-center text-muted-foreground text-sm">{t('charts.noTransactions')}</div>
                )}
              </div>
            )}
         </div>

         </>}

         {/* Top Services Section */}
         <div className="h-full">
            {loadingOps ? (
               <div className="bg-card rounded-2xl border border-border p-6 shadow-sm h-full">
                 <Skeleton className="h-6 w-32 mb-4" />
                 <div className="space-y-4">
                   {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full rounded-xl" />)}
                 </div>
               </div>
            ) : (
            <AdminTopServices 
                services={(operational?.topServices || []).map(s => ({
                  id: s.name,
                  name: s.name,
                  bookingsCount: s.count,
                  estimatedRevenue: s.revenue || 0
                }))} 
                viewAllHref="/receptionist/walkin-booking"
              />
            )}
         </div>
      </div>
      </div>
    </div>
  );
}
