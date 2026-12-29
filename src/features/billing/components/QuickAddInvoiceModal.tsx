'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  billingApi,
  InvoiceType,
  LabOrderForBilling,
  AddInvoiceItemDto,
} from '@/features/billing/api/billing';
import { useTranslations } from 'next-intl';
import { servicesApi } from '@/features/services/api/services';
import { Service } from '@/types';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  CheckCircleIcon,
  PlusIcon,
  TrashIcon,
  TestTubeIcon,
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { useFormat } from '@/hooks/useFormat';
import { useTestName } from '@/hooks/useTestName';

interface QuickAddInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoiceType: InvoiceType;
  pendingLabOrders: LabOrderForBilling[];
  onSubmit: (labOrderIds: string[], items: AddInvoiceItemDto[]) => Promise<void>;
  isSubmitting: boolean;
  bookingId?: string;
}

export function QuickAddInvoiceModal({
  isOpen,
  onClose,
  invoiceType,
  pendingLabOrders,
  onSubmit,
  isSubmitting,
  bookingId,
}: QuickAddInvoiceModalProps) {
  const tIcon = useTranslations('ui.iconButtons');
  const testName = useTestName();
  const formats = useFormat();
  const t = useTranslations('receptionistBilling.bookingInvoices.quickAddModal');

  const [selectedLabOrderIds, setSelectedLabOrderIds] = useState<Set<string>>(new Set());
  const [manualItems, setManualItems] = useState<(AddInvoiceItemDto & { medicineId?: string })[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  
  // Free text / service add form
  const [newItemName, setNewItemName] = useState('');
  const [newUnitPrice, setNewUnitPrice] = useState<number | ''>('');
  const [newQuantity, setNewQuantity] = useState<number | ''>(1);
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      if (invoiceType === InvoiceType.SERVICE) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSelectedLabOrderIds(new Set(pendingLabOrders.map((o) => o.id)));
      } else {
        setSelectedLabOrderIds(new Set());
      }
      setManualItems([]);
      setNewItemName('');
      setNewUnitPrice('');
      setNewQuantity(1);
      setSelectedServiceId('');

      if (invoiceType !== InvoiceType.PHARMACY) {
        servicesApi.getAll({ isActive: true }).then(setServices).catch(() => {});
      } else if (bookingId) {
        billingApi.getMedicinesToBill(bookingId)
          .then((medicines) =>
            setManualItems(
              medicines.map((item, idx) => ({
                itemName: item.medicineName,
                unitPrice: Number(item.unitPrice ?? 0),
                quantity: item.quantity,
                sortOrder: idx,
                medicineId: item.medicineId ?? undefined,
              })),
            ),
          )
          .catch(() => {});
      }
    }
  }, [isOpen, invoiceType, pendingLabOrders, bookingId]);

  const toggleLabOrder = (id: string) => {
    setSelectedLabOrderIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleAddManualItem = () => {
    if (!newItemName || !newUnitPrice || !newQuantity) return;
    setManualItems((prev) => [
      ...prev,
      {
        itemName: newItemName,
        unitPrice: Number(newUnitPrice),
        quantity: Number(newQuantity),
        serviceId: selectedServiceId || undefined,
        sortOrder: 100 + prev.length,
      },
    ]);
    setNewItemName('');
    setNewUnitPrice('');
    setNewQuantity(1);
    setSelectedServiceId('');
  };

  const handleRemoveManualItem = (index: number) => {
    setManualItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleServiceSelect = (val: string) => {
    setSelectedServiceId(val);
    if (val) {
      const svc = services.find((s) => s.id === val);
      if (svc) {
        setNewItemName(svc.name);
        setNewUnitPrice(svc.price);
      }
    } else {
      setNewItemName('');
      setNewUnitPrice('');
    }
  };


  const handleSubmit = async () => {
    await onSubmit(Array.from(selectedLabOrderIds), manualItems);
  };

  const getTitle = () => {
    switch (invoiceType) {
      case InvoiceType.CONSULTATION: return t('titleConsultation');
      case InvoiceType.SERVICE: return t('titleLab');
      case InvoiceType.PHARMACY: return t('titlePharmacy');
      default: return t('titleDefault');
    }
  };

  const hasPendingOrders = invoiceType === InvoiceType.SERVICE && pendingLabOrders.length > 0;
  const isFormValid = selectedLabOrderIds.size > 0 || manualItems.length > 0;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl p-4 bg-card max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl text-primary">{getTitle()}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Section 1: Pending Orders (LAB only) */}
          {invoiceType === InvoiceType.SERVICE && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-muted-ink uppercase tracking-wide">
                {t('pendingOrders', { count: pendingLabOrders.length })}
              </h3>
              {hasPendingOrders ? (
                <Card className="border p-3 space-y-2 bg-surface/50">
                  {pendingLabOrders.map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between p-2 rounded-md hover:bg-muted transition-colors cursor-pointer"
                      onClick={() => toggleLabOrder(order.id)}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                            selectedLabOrderIds.has(order.id)
                              ? 'bg-primary border-primary text-primary-foreground'
                              : 'border-input'
                          }`}
                        >
                          {selectedLabOrderIds.has(order.id) && <CheckCircleIcon size={14} />}
                        </div>
                        <div>
                          <p className="font-medium text-foreground text-sm flex items-center gap-1.5">
                            <TestTubeIcon size={14} className="text-primary" />
                            {testName(order)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </Card>
              ) : (
                <p className="text-sm text-muted-foreground italic">{t('emptyPending')}</p>
              )}
            </div>
          )}

          {/* Section 2: Manual Items */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-muted-ink uppercase tracking-wide flex justify-between items-center">
              <span>
                {invoiceType === InvoiceType.CONSULTATION && t('manualItemsConsultation')}
                {invoiceType === InvoiceType.SERVICE && t('manualItemsLab')}
                {invoiceType === InvoiceType.PHARMACY && t('manualItemsPharmacy')}
              </span>
            </h3>

            {/* Added Manual Items List */}
            {manualItems.length > 0 && (
              <div className="space-y-2 mb-4 max-h-[250px] overflow-y-auto pr-1">
                {manualItems.map((item, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl border border-border bg-card shadow-sm gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-muted-ink text-sm truncate">{item.itemName}</p>
                      {invoiceType === InvoiceType.PHARMACY && (
                        <div className="mt-1 flex items-center gap-1.5">
                          {item.medicineId ? (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium bg-done-soft text-done border border-done/25">
                              <span className="w-1.5 h-1.5 rounded-full bg-done" />
                              {t('systemMedicine')}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium bg-muted text-muted-ink border border-border">
                              <span className="w-1.5 h-1.5 rounded-full bg-avatar" />
                              {t('manualMedicine')}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-3 self-end sm:self-auto flex-wrap sm:flex-nowrap">
                      {/* Price input */}
                      <div className="flex items-center gap-1.5">
                        <Label className="text-xs text-muted-foreground font-medium sm:hidden">{t('price')}</Label>
                        <Input
                          type="number"
                          min="0"
                          step="1000"
                          className="h-8 w-24 text-xs font-semibold text-muted-ink rounded-lg text-right"
                          value={item.unitPrice}
                          onChange={(e) => {
                            const val = e.target.value ? Number(e.target.value) : 0;
                            setManualItems((prev) =>
                              prev.map((it, i) => (i === idx ? { ...it, unitPrice: val } : it))
                            );
                          }}
                        />
                      </div>

                      {/* Quantity input */}
                      <div className="flex items-center gap-1.5">
                        <Label className="text-xs text-muted-foreground font-medium sm:hidden">SL</Label>
                        <Input
                          type="number"
                          min="1"
                          className="h-8 w-16 text-xs font-semibold text-muted-ink rounded-lg text-center"
                          value={item.quantity}
                          onChange={(e) => {
                            const val = e.target.value ? Number(e.target.value) : 1;
                            setManualItems((prev) =>
                              prev.map((it, i) => (i === idx ? { ...it, quantity: val } : it))
                            );
                          }}
                        />
                      </div>

                      <div className="w-24 text-right">
                        <span className="font-bold text-primary text-xs">
                          {formats.money(Number(item.quantity) * Number(item.unitPrice))}
                        </span>
                      </div>

                      <Button
                        aria-label={tIcon('delete')}
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive-soft rounded-lg"
                        onClick={() => handleRemoveManualItem(idx)}
                      >
                        <TrashIcon size={16} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add manual item form */}
            <div className="p-4 rounded-xl border border-dashed border-input bg-surface/50 space-y-4">
              {invoiceType !== InvoiceType.PHARMACY && (
                <div className="space-y-1.5">
                  <Label className="text-xs">{t('searchService')}</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-border bg-card px-3 py-2 text-sm ring-offset-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-input focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={selectedServiceId}
                    onChange={(e) => handleServiceSelect(e.target.value)}
                  >
                    <option value="">{t('selectService')}</option>
                    {services.map((svc) => (
                      <option key={svc.id} value={svc.id}>
                        {svc.name} - {formats.money(svc.price)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <Label className="text-xs">
                    {invoiceType === InvoiceType.CONSULTATION && t('itemNameConsultation')}
                    {invoiceType === InvoiceType.SERVICE && t('itemNameLab')}
                    {invoiceType === InvoiceType.PHARMACY && t('itemNamePharmacy')}
                  </Label>
                  <Input
                    placeholder={t('itemNamePlaceholder')}
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">{t('quantity')}</Label>
                  <Input
                    type="number"
                    min="1"
                    value={newQuantity}
                    onChange={(e) => setNewQuantity(e.target.value ? Number(e.target.value) : '')}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">{t('price')}</Label>
                  <Input
                    type="number"
                    min="0"
                    step="1000"
                    value={newUnitPrice}
                    onChange={(e) => setNewUnitPrice(e.target.value ? Number(e.target.value) : '')}
                  />
                </div>
              </div>
              
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full text-primary border-primary/25 hover:bg-soft mt-2"
                onClick={handleAddManualItem}
                disabled={!newItemName || !newUnitPrice || !newQuantity}
              >
                <PlusIcon className="mr-2" size={14} /> {t('addBtn')}
              </Button>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-border">
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            {t('cancel')}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!isFormValid || isSubmitting}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {isSubmitting ? t('submitting') : t('submit')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
