'use client';

import { useTranslations } from 'next-intl';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from '@/i18n/navigation';
import { labOrdersApi, type LabFormType, type LabOrder } from '@/features/lab/api/lab-orders';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DateRangePicker } from '@/components/shared/DateRangePicker';
import { type DateRange } from 'react-day-picker';
import {
  UserIcon,
  CalendarIcon,
  FunnelIcon,
  EyeIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
} from '@phosphor-icons/react';
import { calcAge } from '@/lib/utils/patient.utils';
import { resultSummary } from '@/features/lab/utils/result-summary';
import { useFormat } from '@/hooks/useFormat';
import { useTestName } from '@/hooks/useTestName';

const CATEGORIES: ('ALL' | LabFormType)[] = ['ALL', 'BLOOD_LAB', 'IMAGING', 'ECG', 'ENDOSCOPY', 'SPIROMETRY', 'GENERAL'];

export default function TechnicianHistoryPage() {
  const tIcon = useTranslations('ui.iconButtons');
  const testName = useTestName();
  const formats = useFormat();
  const t = useTranslations('technicianWorklist');
  const router = useRouter();

  // Filters State
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'ALL' | LabFormType>('ALL');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  // Pagination State
  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  // Data State
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<LabOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await labOrdersApi.getTechnicianHistory({
        page,
        limit,
        search: search || undefined,
        labFormType: category && category !== 'ALL' ? category : undefined,
        startDate: dateRange?.from ? format(dateRange.from, 'yyyy-MM-dd') : undefined,
        endDate: dateRange?.to ? format(dateRange.to, 'yyyy-MM-dd') : undefined,
      });

      setOrders(res.items);
      setTotal(res.total);
      setTotalPages(res.pages);
    } catch (err) {
      void err;
      toast.error(t('messages.fetchHistoryError'));
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, category, dateRange, t]);

  // Refetch when filters or pagination change
  useEffect(() => {
    void fetchHistory();
  }, [fetchHistory]);

  const handleResetFilters = () => {
    setSearch('');
    setCategory('ALL');
    setDateRange(undefined);
    setPage(1);
  };

  const handleOpenWorkspace = (orderId: string) => {
    router.push(`/technician/lab-worklist/${orderId}`);
  };

  return (
    <div className="flex flex-col h-full bg-surface overflow-hidden font-vietnam">
      {/* Filters Area - Clean row inside the gray workspace under layout header */}
      <div className="bg-surface border-b border-border px-8 py-4 shrink-0 flex flex-wrap items-center gap-4">
        {/* Search */}
        <div className="flex-1 min-w-[240px]">
          <Input
            type="text"
            placeholder={t('historyPage.searchPlaceholder')}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full h-10 px-4 rounded-xl border-border bg-card text-xs focus-visible:ring-primary/25"
          />
        </div>

        {/* Category */}
        <div className="min-w-[180px]">
          <Select
            value={category}
            onValueChange={(val) => {
              setCategory(val as 'ALL' | LabFormType);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full h-10 rounded-xl border-border bg-card text-xs text-muted-ink font-semibold">
              <SelectValue placeholder={t('historyPage.allCategories')} />
            </SelectTrigger>
            <SelectContent position="popper">
              {CATEGORIES.map((category) => (
                <SelectItem key={category} value={category}>
                  {category === 'ALL' ? t('historyPage.allCategories') : t(`workspace.types.${category}` as Parameters<typeof t>[0])}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Date range filters */}
        <div className="flex items-center gap-2">
          <DateRangePicker
            date={dateRange}
            setDate={(range) => {
              setDateRange(range);
              setPage(1);
            }}
            align="end"
          />
        </div>

        {/* Reset */}
        {(search || (category && category !== 'ALL') || dateRange?.from || dateRange?.to) && (
          <Button
            variant="ghost"
            onClick={handleResetFilters}
            className="h-10 px-4 text-xs font-bold text-muted-foreground hover:text-foreground"
          >
            {t('historyPage.clearFilters')}
          </Button>
        )}
      </div>

      {/* Main List Area */}
      <div className="flex-1 overflow-y-auto p-8">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <Card key={n} className="p-6 border-border">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-4 w-72" />
                  </div>
                  <Skeleton className="h-10 w-28 rounded-xl" />
                </div>
              </Card>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-card border border-border rounded-2xl p-8 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-surface flex items-center justify-center text-muted-foreground mb-4 border border-border">
              <FunnelIcon size={32} />
            </div>
            <h3 className="font-bold text-muted-ink text-lg">{t('historyPage.noResults')}</h3>
            <p className="text-muted-foreground text-sm mt-1 max-w-md">{t('historyPage.noResultsDesc')}</p>
          </div>
        ) : (
          <div className="space-y-4 max-w-[1200px] mx-auto">
            {orders.map((order) => {
              const p = order.patientProfile;
              const dateText = order.result?.resultDate
                ? formats.dateTime(order.result.resultDate)
                : order.orderedAt
                ? formats.dateTime(order.orderedAt)
                : '—';

              return (
                <Card
                  key={order.id}
                  className="group overflow-hidden border-border hover:border-primary/25 hover:shadow-md transition-all duration-300 cursor-pointer p-6 bg-card"
                  onClick={() => handleOpenWorkspace(order.id)}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex-1 space-y-3">
                      {/* Top Row: Category and Code */}
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary" className="bg-soft text-primary font-medium border-none px-2.5 py-0.5 rounded-lg text-xs">
                          {order.service?.labFormType || 'GENERAL'}
                        </Badge>
                        <span className="text-xs text-muted-foreground font-bold font-mono bg-muted px-2 py-0.5 rounded">
                          {p?.patientCode || '—'}
                        </span>
                      </div>

                      {/* Patient Name & Service */}
                      <div>
                        <h3 className="text-base font-bold text-foreground tracking-tight leading-tight group-hover:text-primary transition-colors">
                          {p?.fullName || '—'}
                        </h3>
                        <div className="text-sm font-bold text-muted-ink mt-1">
                          {testName(order)}
                        </div>
                      </div>

                      {/* Doctor Notes / Result Preview */}
                      {resultSummary(order.result?.resultText) && (
                        <div className="text-xs text-muted-foreground line-clamp-2 bg-surface/50 border border-border p-3 rounded-xl font-medium max-w-3xl">
                          <span className="font-medium text-muted-ink block mb-0.5 text-xs">{t('forms.shared.conclusion')}</span>
                          {resultSummary(order.result?.resultText)}
                        </div>
                      )}

                      {/* Footer Vitals & Date */}
                      <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <UserIcon size={14} />
                          {p?.gender === 'MALE' ? t('workspace.gender.male') : p?.gender === 'FEMALE' ? t('workspace.gender.female') : '—'}
                          {p?.dateOfBirth ? ` • ${calcAge(p.dateOfBirth)} ${t('workspace.sidebar.ageUnit')}` : ''}
                        </span>
                        <span className="flex items-center gap-1">
                          <CalendarIcon size={14} />
                          {t('historyPage.completedAt', { date: dateText })}
                        </span>
                        {order.result?.isAbnormal && (
                          <span className="text-destructive bg-destructive-soft px-2 py-0.5 rounded-lg font-medium border border-destructive/25 text-xs">
                            {t('historyPage.abnormal')}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Right Button */}
                    <div className="shrink-0 flex items-center">
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-border hover:border-primary hover:text-primary font-bold px-4 h-10 rounded-xl flex items-center gap-1.5 transition-all"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenWorkspace(order.id);
                        }}
                      >
                        <EyeIcon size={16} />
                        {t('historyPage.viewDetail')}
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Pagination Footer */}
      {!loading && totalPages > 1 && (
        <div className="bg-card border-t border-border px-8 py-4 shrink-0 flex items-center justify-between">
          <div className="text-xs font-bold text-muted-foreground">
            {t('historyPage.showingResults', { count: orders.length, total })}
          </div>
          <div className="flex items-center gap-2">
            <Button
              aria-label={tIcon('back')}
              size="sm"
              variant="outline"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-9 px-3 rounded-lg border-border"
            >
              <ArrowLeftIcon size={16} />
            </Button>
            <span className="text-xs font-bold text-muted-ink px-2">
              {t('historyPage.pageInfo', { page, total: totalPages })}
            </span>
            <Button
              aria-label={tIcon('next')}
              size="sm"
              variant="outline"
              disabled={page === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-9 px-3 rounded-lg border-border"
            >
              <ArrowRightIcon size={16} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
