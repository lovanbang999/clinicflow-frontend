'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ReceiptIcon, SyringeIcon, StethoscopeIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import { Invoice, InvoiceStatus } from '@/features/billing/api/billing';
import { InvoiceAddServiceForm } from './InvoiceAddServiceForm';
import { useFormat } from '@/hooks/useFormat';

interface InvoiceServiceListProps {
  invoice: Invoice;
  onAddItem?: (itemName: string, unitPrice: number, quantity: number) => Promise<void>;
  onRemoveItem?: (itemId: string) => Promise<void>;
}

export function InvoiceServiceList({ invoice, onAddItem, onRemoveItem }: InvoiceServiceListProps) {
  const formats = useFormat();
  const t = useTranslations('receptionistBilling.detail');
  const tAdd = useTranslations('receptionistBilling.detail.addService');

  const [showAddForm, setShowAddForm] = useState(false);

  const isDraft = invoice.status === InvoiceStatus.DRAFT || invoice.status === InvoiceStatus.OPEN;


  return (
    <Card className="rounded-2xl border border-border shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-border bg-surface/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ReceiptIcon size={20} className="text-muted-foreground" />
          <h2 className="font-semibold text-foreground">{t('itemsTitle')}</h2>
        </div>
        {isDraft && onAddItem && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowAddForm((v) => !v)}
            className="h-8 gap-1.5 text-xs border-dashed border-primary text-primary hover:bg-soft cursor-pointer"
          >
            <PlusIcon size={13} />
            {tAdd('addBtn')}
          </Button>
        )}
      </div>

      {/* Add item inline form */}
      {showAddForm && isDraft && onAddItem && (
        <InvoiceAddServiceForm
          onAddItem={onAddItem}
          onClose={() => setShowAddForm(false)}
        />
      )}

      <div className="p-0 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground bg-surface border-b border-border">
            <tr>
              <th className="px-6 py-3 font-semibold">{t('tables.serviceName')}</th>
              <th className="px-6 py-3 font-semibold text-center">{t('tables.qty')}</th>
              <th className="px-6 py-3 font-semibold text-right">{t('tables.price')}</th>
              <th className="px-6 py-3 font-semibold text-right">{t('tables.total')}</th>
              {isDraft && onRemoveItem && <th className="px-4 py-3 w-10" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
             {invoice.items?.map((item) => {
               const isLabItem = item.isLab || item.labOrderId;
               return (
                 <tr key={item.id} className="hover:bg-surface/50">
                   <td className="px-6 py-4 cursor-pointer">
                     <div className="flex items-center gap-3">
                       <div className={`p-2 rounded-lg ${isLabItem ? 'bg-warn-soft text-warn' : 'bg-soft text-primary'}`}>
                         {isLabItem ? <SyringeIcon size={16} /> : <StethoscopeIcon size={16} />}
                       </div>
                       <div>
                         <p className="font-medium text-foreground">{item.itemName}</p>
                         {isLabItem && (
                           <p className="text-xs text-warn font-medium">{t('labLabel')}</p>
                         )}
                       </div>
                     </div>
                   </td>
                   <td className="px-6 py-4 text-center text-muted-ink">{item.quantity}</td>
                   <td className="px-6 py-4 text-right text-muted-ink">{formats.money(item.unitPrice)}</td>
                   <td className="px-6 py-4 text-right font-medium text-foreground">{formats.money(item.totalPrice)}</td>
                   {isDraft && onRemoveItem && (
                     <td className="px-4 py-4">
                       {!isLabItem && (
                         <button
                           onClick={() => onRemoveItem(item.id)}
                           className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive-soft transition-colors cursor-pointer"
                           title={tAdd('deleteTitle')}
                         >
                           <TrashIcon size={14} />
                         </button>
                       )}
                     </td>
                   )}
                 </tr>
               );
             })}
            <tr className="bg-surface">
              <td colSpan={3} className="px-6 py-4 text-right font-semibold text-muted-ink">{t('totalLabel')}</td>
              <td className="px-6 py-4 text-right font-bold text-primary text-base cursor-pointer">
                {formats.money(invoice.totalAmount)}
              </td>
              {isDraft && onRemoveItem && <td />}
            </tr>
          </tbody>
        </table>
      </div>
    </Card>
  );
}
