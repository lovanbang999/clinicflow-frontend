'use client';

import { useEffect, useEffectEvent, useState } from 'react';
import { useTranslations } from 'next-intl';
import { QRCodeSVG } from 'qrcode.react';
import { Notice } from '@/components/core/Notice';
import { Button } from '@/components/core/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAction } from '@/hooks/useAction';
import { useFormat } from '@/hooks/useFormat';
import { cashApi, type QrPayment } from '../api/cash';

const ASK_EVERY_MS = 2_500;

interface QrDialogProps {
  first: QrPayment;
  patientName: string;
  onPaid: (receiptId: string | null) => void;
  /** To the other ways to pay. */
  onBack: () => void;
  onClose: () => void;
}

/** The code the patient scans. Only the bank says that the money came in: this waits for it. */
export function QrDialog({ first, patientName, onPaid, onBack, onClose }: QrDialogProps) {
  const t = useTranslations('cashier.qr');
  const format = useFormat();
  const { run, isBusy } = useAction();
  const [payment, setPayment] = useState(first);
  const isWaiting = payment.status === 'WAITING';

  const show = (next: QrPayment) => {
    setPayment(next);
    if (next.status === 'PAID') onPaid(next.receiptId);
  };
  const showLater = useEffectEvent(show);
  useEffect(() => {
    if (!isWaiting) return;
    let isGone = false;
    const timer = setInterval(() => {
      cashApi.qr(first.id).then(
        (next) => !isGone && showLater(next),
        // No answer this time: the next one is a moment away
        () => {},
      );
    }, ASK_EVERY_MS);
    return () => {
      isGone = true;
      clearInterval(timer);
    };
  }, [first.id, isWaiting]);

  /** The code stops working for the clinic, not for a transfer that is on its way. */
  const leave = (next: () => void) => {
    if (isWaiting) void cashApi.cancelQr(payment.id).catch(() => {});
    next();
  };

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && leave(onClose)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('title', { amount: format.money(payment.amount) })}</DialogTitle>
          <DialogDescription>
            {t('for', { name: patientName, code: payment.code })}
          </DialogDescription>
        </DialogHeader>
        <div className="grid justify-items-center gap-4">
          {payment.isSimulated && (
            <Notice tone="warn" title={t('simulated')} className="w-full">
              {t('simulatedText')}
            </Notice>
          )}
          {/* Cameras want black on white, in the dark theme too */}
          <QRCodeSVG
            value={payment.qrText}
            size={232}
            marginSize={4}
            title={t('image')}
            className={payment.isExpired || !isWaiting ? 'rounded-2xl opacity-20' : 'rounded-2xl'}
          />
          <div role="status" className="w-full text-center">
            {payment.status === 'NEEDS_CHECK' ? (
              <Notice
                tone="danger"
                title={t(`problems.${payment.problem ?? 'NOTHING_DUE'}`)}
                className="text-left"
              >
                {t('check', { amount: format.money(payment.receivedAmount ?? 0) })}
              </Notice>
            ) : (
              <p className="text-muted-foreground">
                {payment.isExpired
                  ? t('expired')
                  : t('waiting', { time: format.time(payment.expiresAt) })}
              </p>
            )}
          </div>
        </div>
        <DialogFooter className="flex-wrap">
          <Button variant="secondary" onClick={() => leave(onBack)}>
            {t('other')}
          </Button>
          {payment.isSimulated && isWaiting && (
            <Button
              disabled={isBusy}
              onClick={() => run(() => cashApi.simulateQr(payment.id), { then: show })}
            >
              {t('simulate')}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
