'use client';

import { useTranslations } from 'next-intl';
import { useState, useCallback, useEffect } from 'react';
import { useRouter } from '@/i18n/navigation';
import { labOrdersApi, type LabOrder } from '@/features/lab/api/lab-orders';
import { useApiData } from '@/hooks/useApiData';
import { useLabOrderSocket } from '@/features/lab/hooks/useLabOrderSocket';
import { WorklistSearchBar } from '@/features/lab/components/WorklistSearchBar';
import { toast } from 'sonner';
import { FileTextIcon, HourglassIcon, MicroscopeIcon, CheckCircleIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserIcon, CalendarIcon, ClockIcon } from '@phosphor-icons/react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useDoctorName } from '@/hooks/useDoctorName';
import { useLiveData } from '@/hooks/useLiveData';
import { ConnectionNotice } from '@/components/ui/connection-notice';
import { useFormat } from '@/hooks/useFormat';
import { StatusBadge } from '@/components/clinic/StatusBadge';
import { useTestName } from '@/hooks/useTestName';

type TabKey = 'pending' | 'inProgress';
type UnifiedOrder = LabOrder;

export default function TechnicianWorklistPage() {
  const formats = useFormat();
  const t = useTranslations('technicianWorklist');
  const testName = useTestName();
  const doctorName = useDoctorName();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [newOrderIds, setNewOrderIds] = useState<Set<string>>(new Set());
  const [orderIdToStart, setOrderIdToStart] = useState<string | null>(null);

  const { data: allOrders, isLoading, refetch } = useApiData(
    async () => {
      try {
        const labReady = await labOrdersApi.getReadyToPerformOrders();
        return labReady;
      } catch (err) {
        void err;
        toast.error(t('messages.fetchError'));
        return [];
      }
    },
    [],
  );

  const orders = (allOrders ?? []).filter((o: UnifiedOrder) => {
    const matchesTab =
      activeTab === 'pending' ? o.status === 'PAID' :
        activeTab === 'inProgress' ? o.status === 'IN_PROGRESS' :
          false;

    if (!matchesTab) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const name = (o.patientProfile?.fullName ?? '').toLowerCase();
    const code = (o.patientProfile?.patientCode ?? '').toLowerCase();
    return name.includes(q) || code.includes(q);
  });

  const handleStart = useCallback(async (orderId: string) => {
    try {
      const order = (allOrders ?? []).find(o => o.id === orderId);
      if (!order) return;

      await labOrdersApi.updateOrderStatus(orderId, 'IN_PROGRESS');
      toast.success(t('messages.statusUpdated'));
      router.push(`/technician/lab-worklist/${orderId}`);
    } catch (err) {
      void err;
      toast.error(t('messages.statusUpdateError'));
    }
  }, [allOrders, router, t]);

  // Subscribe to WebSocket: auto-refresh when a new paid lab order arrives
  const { onNewLabOrder, isConnected } = useLabOrderSocket();
  const { isLost } = useLiveData(isConnected, () => void refetch());
  useEffect(() => {
    const unsubscribe = onNewLabOrder((payload) => {
      toast.info(t('messages.newOrderArrived', { name: payload.patientName }));

      // Track new IDs to show pulse animation
      setNewOrderIds(prev => {
        const next = new Set(prev);
        payload.labOrderIds.forEach(id => next.add(id));
        return next;
      });

      // Clear highlight after 10 seconds
      setTimeout(() => {
        setNewOrderIds(prev => {
          const next = new Set(prev);
          payload.labOrderIds.forEach(id => next.delete(id));
          return next;
        });
      }, 10000);

      void refetch();
    });
    return () => { unsubscribe?.(); };
  }, [onNewLabOrder, refetch, t]);

  const handleOpenWorkspace = (order: UnifiedOrder) => {
    router.push(`/technician/lab-worklist/${order.id}`);
  };

  const tabs = [
    { key: 'pending' as TabKey, label: <div className="flex items-center gap-1.5"><HourglassIcon size={18} /> <span>{t('tabs.pending')} ({(allOrders ?? []).filter((o: LabOrder) => o.status === 'PAID').length})</span></div> },
    { key: 'inProgress' as TabKey, label: <div className="flex items-center gap-1.5"><MicroscopeIcon size={18} /> <span>{t('tabs.inProgress')} ({(allOrders ?? []).filter((o: LabOrder) => o.status === 'IN_PROGRESS').length})</span></div> },
  ];

  return (
    <div className="flex flex-col h-full bg-surface overflow-hidden">
      <ConnectionNotice isLost={isLost} onReload={() => void refetch()} />
      {/* Filters & Tabs Area - Clean toolbar row inside the gray workspace under layout header */}
      <div className="bg-surface border-b border-border px-8 py-4 shrink-0 flex flex-wrap items-center justify-between gap-4">
        {/* Tabs */}
        <div>
          <Tabs
            value={activeTab}
            onValueChange={(val) => {
              setActiveTab(val as TabKey);
            }}
            className="w-full"
          >
            <TabsList className="bg-muted/80 p-1 rounded-xl">
              {tabs.map((tab) => (
                <TabsTrigger
                  key={tab.key}
                  value={tab.key}
                  className="px-6 py-2 rounded-lg text-xs font-bold transition-all data-[state=active]:bg-card data-[state=active]:text-primary data-[state=active]:shadow-sm"
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Search & Refresh & History Link */}
        <div className="flex items-center gap-3">
          <WorklistSearchBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onRefresh={refetch}
            isLoading={isLoading}
          />
          
          <Button
            variant="outline"
            onClick={() => router.push('/technician/history')}
            className="h-10 rounded-xl border-border bg-card text-xs font-bold text-muted-ink hover:text-primary hover:border-primary/25 flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <CheckCircleIcon size={18} className="text-muted-foreground" />
            <span>{t('tabs.history')}</span>
          </Button>
        </div>
      </div>

      <div className="flex-1 px-8 py-8 overflow-y-auto min-h-0">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <Card key={i} className="p-5 border-border shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-3 flex-1">
                    <Skeleton className="h-5 w-1/3 rounded-md" />
                    <Skeleton className="h-4 w-1/2 rounded-md" />
                    <Skeleton className="h-3 w-1/4 rounded-md" />
                  </div>
                  <Skeleton className="h-9 w-24 rounded-lg" />
                </div>
              </Card>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-card rounded-2xl border-2 border-dashed border-border shadow-sm">
            <div className="w-20 h-20 bg-surface rounded-full flex items-center justify-center mb-4">
              <FileTextIcon size={40} className="text-muted-foreground" />
            </div>
            <p className="text-muted-foreground font-bold text-lg">{t('worklist.empty')}</p>
            <p className="text-muted-foreground text-sm mt-1">{t('worklist.emptyDesc')}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order: UnifiedOrder) => {
              const patient = order.patientProfile;
              const doctor = order.booking?.doctor;
              const isNew = newOrderIds.has(order.id);

              return (
                <Card
                  key={order.id}
                  className={cn(
                    "group relative overflow-hidden border-border hover:border-primary/25 hover:shadow-md transition-all duration-300 cursor-pointer",
                    isNew && "ring-2 ring-primary/25 ring-offset-2"
                  )}
                  onClick={() => handleOpenWorkspace(order)}
                >
                  {isNew && (
                    <div className="absolute top-0 left-0 w-1 h-full bg-primary animate-pulse" />
                  )}

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-bold text-foreground text-base group-hover:text-primary transition-colors truncate">
                            {testName(order)}
                          </h3>
                          <StatusBadge kind="order" status={order.status as never} />
                        </div>

                        <div className="flex flex-wrap items-center gap-y-1 gap-x-4">
                          {patient && (
                            <div className="flex items-center gap-1.5 text-sm text-muted-ink">
                              <UserIcon size={16} className="text-muted-foreground" />
                              <span className="font-semibold text-muted-ink">{patient.fullName}</span>
                              <span className="text-muted-foreground">({patient.patientCode})</span>
                            </div>
                          )}

                          {doctor && (
                            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                              <MicroscopeIcon size={16} className="text-muted-foreground" />
                              <span>{doctorName(doctor.fullName)}</span>
                            </div>
                          )}

                          {/* Assignment badge */}
                          {order.assignedTechnicianId ? (
                            <Badge className="text-xs font-bold bg-soft text-primary border border-primary/25 px-2">
                              {t('worklist.assigned')}
                            </Badge>
                          ) : (
                            <Badge className="text-xs font-bold bg-surface text-muted-foreground border border-border px-2">
                              {t('worklist.auto')}
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border">
                          {order.orderedAt && (
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                              <CalendarIcon size={14} />
                              {formats.date(order.orderedAt)}
                            </div>
                          )}
                          {order.orderedAt && (
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                              <ClockIcon size={14} />
                              {formats.time(order.orderedAt)}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col items-end justify-between gap-3 shrink-0">
                        {order.status === 'PAID' && (
                          <Button
                            size="sm"
                            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-5 h-9 rounded-xl shadow-sm"
                            onClick={(e) => { e.stopPropagation(); setOrderIdToStart(order.id); }}
                          >
                            {t('worklist.actions.start')}
                          </Button>
                        )}
                        {order.status === 'IN_PROGRESS' && (
                          <Button
                            size="sm"
                            className="bg-done hover:bg-done/90 text-card font-bold px-5 h-9 rounded-xl shadow-sm"
                            onClick={(e) => { e.stopPropagation(); handleOpenWorkspace(order); }}
                          >
                            {t('worklist.actions.result')}
                          </Button>
                        )}
                        {order.status === 'COMPLETED' && (
                          <div className="h-9 flex items-center pr-2">
                            <CheckCircleIcon size={24} weight="fill" className="text-done" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <AlertDialog open={!!orderIdToStart} onOpenChange={(open) => !open && setOrderIdToStart(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('worklist.confirmStartTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('worklist.confirmStartDesc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('workspace.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (orderIdToStart) {
                  void handleStart(orderIdToStart);
                  setOrderIdToStart(null);
                }
              }}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {t('worklist.actions.start')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
