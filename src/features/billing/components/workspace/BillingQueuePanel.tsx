'use client';

import { useState } from 'react';
import { WorkspaceQueueItem } from '@/features/billing/api/billing';
import { BillingQueueItem } from './BillingQueueItem';
import { Input } from '@/components/ui/input';
import { MagnifyingGlassIcon, FunnelIcon } from '@phosphor-icons/react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';

import { useTranslations } from 'next-intl';
import { hasPaymentDue } from '@/features/billing/utils/payment-due';

interface BillingQueuePanelProps {
  items: WorkspaceQueueItem[];
  isLoading: boolean;
  selectedBookingId: string | null;
  onSelect: (bookingId: string) => void;
  onSearchChange: (val: string) => void;
}

export function BillingQueuePanel({
  items,
  isLoading,
  selectedBookingId,
  onSelect,
  onSearchChange,
}: BillingQueuePanelProps) {
  const t = useTranslations('receptionistBilling');
  const [activeTab, setActiveTab] = useState('all');

  const filteredItems = items.filter((item) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'pending') return hasPaymentDue(item);
    if (activeTab === 'paid') return !hasPaymentDue(item) && item.totalAmount > 0;
    if (activeTab === 'urgent') return item.isUrgent;
    return true;
  });

  return (
    <div className="flex flex-col h-full bg-surface border-r border-border">
      {/* Search Header */}
      <div className="p-4 bg-card border-b border-border">
        <div className="relative group">
          <MagnifyingGlassIcon 
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" 
            size={18} 
          />
          <Input 
            placeholder={t('queuePanel.searchPlaceholder')} 
            className="pl-10 h-10 bg-surface border-transparent hover:bg-muted focus:bg-card focus:border-primary focus:ring-4 focus:ring-primary/25 rounded-xl transition-all"
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <Tabs defaultValue="all" className="w-full mt-4" onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-4 w-full bg-muted p-1 rounded-xl h-9">
            <TabsTrigger value="all" className="text-xs font-medium rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm cursor-pointer">{t('queuePanel.tabs.all')}</TabsTrigger>
            <TabsTrigger value="pending" className="text-xs font-medium rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm cursor-pointer">{t('queuePanel.tabs.pending')}</TabsTrigger>
            <TabsTrigger value="paid" className="text-xs font-medium rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm cursor-pointer">{t('queuePanel.tabs.paid')}</TabsTrigger>
            <TabsTrigger value="urgent" className="text-xs font-medium rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm text-destructive cursor-pointer">{t('queuePanel.tabs.urgent')}</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Queue List */}
      <ScrollArea className="flex-1 p-4">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-32 w-full rounded-2xl" />
            ))}
          </div>
        ) : filteredItems.length > 0 ? (
          <div>
            <div className="flex items-center justify-between mb-3 px-1">
              <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <FunnelIcon size={12} /> {t('queuePanel.patientCount', { count: filteredItems.length })}
              </span>
            </div>
            {filteredItems.map((item) => (
              <BillingQueueItem
                key={item.bookingId}
                item={item}
                isSelected={selectedBookingId === item.bookingId}
                onClick={() => onSelect(item.bookingId)}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground">
            <MagnifyingGlassIcon size={32} className="mb-2 opacity-50" />
            <p className="text-sm font-medium">{t('queuePanel.empty.title')}</p>
            <p className="text-xs">{t('queuePanel.empty.subtitle')}</p>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
