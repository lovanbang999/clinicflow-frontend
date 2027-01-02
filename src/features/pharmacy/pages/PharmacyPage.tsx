'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { askedPage } from '@/components/clinic/askedPage';
import { CountTabs } from '@/components/core/CountTabs';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Notice } from '@/components/core/Notice';
import { AllergyBadge } from '@/components/clinic/PatientBanner';
import { allergiesOf, Person } from '@/components/clinic/Person';
import { SidePanel } from '@/components/core/SidePanel';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { StatusBadge } from '@/components/clinic/StatusBadge';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { EmptyState } from '@/components/core/EmptyState';
import { SearchBox } from '@/components/core/SearchBox';
import { boardsApi } from '@/features/visits/api/boards';
import { useBoard } from '@/hooks/useBoard';
import { useFormat } from '@/hooks/useFormat';
import { can } from '@/lib/auth/permissions';
import { useAuthStore } from '@/lib/store/authStore';
import { matchesText } from '@/lib/utils/search-text';
import type { PharmacyVisit } from '@/types';
import { stockApi, type Batch, type StockedMedicine } from '../api/stock';
import { BatchPanel } from '../components/BatchPanel';
import { DispenseDialog } from '../components/DispenseDialog';
import { CountDialog, ReceiveDialog } from '../components/StockDialogs';

type Tab = 'waiting' | 'done' | 'stock' | 'batches';

type BatchRow = Batch & { medicine: StockedMedicine };
type Dialog =
  | { kind: 'open'; visit: PharmacyVisit }
  | { kind: 'receive'; medicine: StockedMedicine }
  | { kind: 'count'; batch: Batch };

const isWaiting = ({ prescription }: PharmacyVisit) =>
  prescription.dispenseStatus === 'WAITING' || prescription.dispenseStatus === 'READY';
const nameOf = ({ genericName, concentration }: StockedMedicine) =>
  concentration && !genericName.includes(concentration)
    ? `${genericName} ${concentration}`
    : genericName;

function PharmacyPage({ asked: askedVisit }: { asked: string | null }) {
  const t = useTranslations('dispensary');
  const tCare = useTranslations('care');
  const format = useFormat();
  const user = useAuthStore((state) => state.user);
  const mayStock = !!user && can(user, 'stock.manage');
  const [tab, setTab] = useState<Tab>('waiting');
  const [query, setQuery] = useState('');
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [batchId, setBatchId] = useState<string | null>(null);
  const [asked, setAsked] = useState(askedVisit);
  const board = useBoard(async () => {
    const [visits, stock] = await Promise.all([
      boardsApi.pharmacy(),
      mayStock ? stockApi.list() : [],
    ]);
    return { visits, stock };
  }, [mayStock]);
  const reload = () => void board.reload();
  const closeDialog = () => {
    setDialog(null);
    setAsked(null);
  };
  const finish = () => {
    closeDialog();
    reload();
  };

  const visits = board.data?.visits ?? [];
  const stock = board.data?.stock ?? [];
  const batches: BatchRow[] = stock.flatMap((medicine) =>
    medicine.batches.map((batch) => ({ ...batch, medicine })),
  );
  const waiting = visits.filter(isWaiting);
  const done = visits.filter((visit) => !isWaiting(visit));
  const shownStock = stock.filter((medicine) =>
    matchesText([medicine.genericName, medicine.brandName, medicine.code].join(' '), query),
  );
  const shownBatches = batches
    .filter((batch) =>
      matchesText(
        [batch.lot, batch.medicine.genericName, batch.medicine.brandName].join(' '),
        query,
      ),
    )
    .sort(
      (a, b) =>
        Number(b.state === 'HELD') - Number(a.state === 'HELD') ||
        nameOf(a.medicine).localeCompare(nameOf(b.medicine)) ||
        (a.expiry ?? '9').localeCompare(b.expiry ?? '9'),
    );
  const lowCount = stock.filter(({ isLow }) => isLow).length;
  const heldCount = batches.filter(({ state }) => state === 'HELD').length;

  // A notification led here for one prescription
  const opened = dialog?.kind === 'open' ? dialog.visit : visits.find(({ id }) => id === asked);

  const wanted = (visit: PharmacyVisit) =>
    visit.prescription.items.reduce(
      (sum, { medicineId, quantity }) => sum.set(medicineId, (sum.get(medicineId) ?? 0) + quantity),
      new Map<string | null, number>(),
    );
  const isShort = (visit: PharmacyVisit) =>
    mayStock &&
    [...wanted(visit)].some(
      ([id, quantity]) => (stock.find((medicine) => medicine.id === id)?.usable ?? 0) < quantity,
    );

  const visitColumns: Column<PharmacyVisit>[] = [
    {
      key: 'number',
      header: tCare('columns.number'),
      className: 'font-semibold',
      cell: ({ code }) => code.split('-').at(-1),
    },
    {
      key: 'patient',
      header: tCare('columns.patient'),
      className: '@max-2xl:basis-3/4',
      cell: ({ patientProfile, prescription, medicineQuestions }) => (
        <Person patient={patientProfile} withBirth={false}>
          <AllergyBadge allergies={allergiesOf(patientProfile)} />
          {prescription.replacesId && <Badge>{t('badges.replaced')}</Badge>}
          {medicineQuestions.length > 0 && <Badge variant="warn">{t('badges.asked')}</Badge>}
        </Person>
      ),
    },
    {
      key: 'prescription',
      header: t('columns.prescription'),
      className: 'max-lg:hidden',
      cell: ({ prescription }) =>
        prescription.items.map(({ id, medicineName, quantity, unit }) => (
          <span key={id} className="block">
            {medicineName}, {quantity} {unit}
          </span>
        )),
    },
    {
      key: 'state',
      header: tCare('columns.status'),
      cell: (visit) => {
        if (!isWaiting(visit))
          return <StatusBadge kind="medicine" status={visit.prescription.dispenseStatus} />;
        if (isShort(visit)) return <Badge variant="destructive">{t('badges.short')}</Badge>;
        return (
          <span className="flex flex-wrap gap-1.5">
            <Badge variant={visit.isPaid ? 'done' : 'warn'}>
              {t(visit.isPaid ? 'badges.paid' : 'badges.unpaid')}
            </Badge>
            {visit.prescription.dispenseStatus === 'READY' && (
              <StatusBadge kind="medicine" status="READY" />
            )}
          </span>
        );
      },
    },
    {
      key: 'actions',
      header: tCare('columns.actions'),
      align: 'right',
      isAction: true,
      cell: (visit) =>
        isWaiting(visit) && (
          <Button size="sm" onClick={() => setDialog({ kind: 'open', visit })}>
            {t('open')}
          </Button>
        ),
    },
  ];

  const stockColumns: Column<StockedMedicine>[] = [
    {
      key: 'medicine',
      header: t('columns.medicine'),
      className: '@max-2xl:basis-3/4',
      cell: (medicine) => (
        <>
          <span className="font-semibold">{nameOf(medicine)}</span>
          <span className="block text-sm text-muted-foreground">
            {[medicine.brandName, medicine.code].filter(Boolean).join(', ')}
          </span>
          {medicine.isLow && (
            <Badge variant={medicine.usable ? 'warn' : 'destructive'}>
              {t(medicine.usable ? 'badges.low' : 'badges.empty')}
            </Badge>
          )}
        </>
      ),
    },
    {
      key: 'usable',
      header: t('columns.usable'),
      align: 'right',
      className: 'font-semibold whitespace-nowrap',
      cell: ({ usable, defaultUnit }) => `${format.number(usable)} ${defaultUnit}`,
    },
    {
      key: 'next',
      header: t('columns.next'),
      className: 'whitespace-nowrap',
      cell: ({ batches: own }) => {
        const [next] = own
          .filter(({ state, quantity }) => quantity > 0 && (state === 'OK' || state === 'SOON'))
          .flatMap(({ expiry }) => expiry ?? [])
          .sort();
        return next && format.date(next);
      },
    },
    {
      key: 'actions',
      header: tCare('columns.actions'),
      align: 'right',
      isAction: true,
      cell: (medicine) => (
        <Button
          size="sm"
          variant="secondary"
          aria-label={`${t('stock.receive')}: ${nameOf(medicine)}`}
          onClick={() => setDialog({ kind: 'receive', medicine })}
        >
          {t('stock.receive')}
        </Button>
      ),
    },
  ];

  const batchColumns: Column<BatchRow>[] = [
    {
      key: 'batch',
      header: t('columns.medicine'),
      className: '@max-2xl:basis-3/4',
      cell: ({ medicine, lot }) => (
        <>
          <span className="font-semibold">{nameOf(medicine)}</span>
          <span className="block text-sm text-muted-foreground">{lot}</span>
        </>
      ),
    },
    {
      key: 'expiry',
      header: t('columns.expiry'),
      className: 'whitespace-nowrap',
      cell: ({ expiry }) => expiry && format.date(expiry),
    },
    {
      key: 'left',
      header: t('columns.left'),
      align: 'right',
      className: 'font-semibold',
      cell: ({ quantity }) => format.number(quantity),
    },
    {
      key: 'state',
      header: t('columns.state'),
      cell: ({ state }) => <StatusBadge kind="batch" status={state} />,
    },
    {
      key: 'actions',
      header: tCare('columns.actions'),
      align: 'right',
      isAction: true,
      cell: (batch) => (
        <span className="inline-flex gap-2">
          <Button
            size="sm"
            variant="secondary"
            aria-label={`${t('stock.count')}: ${batch.lot}`}
            onClick={() => setDialog({ kind: 'count', batch })}
          >
            {t('stock.count')}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            aria-label={`${t('batch.view')}: ${batch.lot}`}
            onClick={() => setBatchId(batch.id)}
          >
            {t('batch.view')}
          </Button>
        </span>
      ),
    },
  ];

  const table = () => {
    const none = <EmptyState title={t(`none.${tab}`)} />;
    const label = t(`tabs.${tab}`);
    switch (tab) {
      case 'stock':
        return shownStock.length ? (
          <ListTable label={label} columns={stockColumns} rows={shownStock} />
        ) : (
          none
        );
      case 'batches':
        return shownBatches.length ? (
          <ListTable
            label={label}
            columns={batchColumns}
            rows={shownBatches}
            selectedId={batchId}
          />
        ) : (
          none
        );
      default: {
        const rows = tab === 'waiting' ? waiting : done;
        return rows.length ? <ListTable label={label} columns={visitColumns} rows={rows} /> : none;
      }
    }
  };

  return (
    <StaffPage title={t('title')} subtitle={t('subtitle')}>
      <div className="flex items-start gap-5">
        <div className="min-w-0 flex-1">
          <CountTabs
            label={t('title')}
            value={tab}
            onValueChange={(next) => {
              setTab(next);
              setBatchId(null);
            }}
            tabs={[
              { value: 'waiting', label: t('tabs.waiting'), count: waiting.length },
              { value: 'done', label: t('tabs.done'), count: done.length },
              ...(mayStock
                ? [
                    { value: 'stock' as const, label: t('tabs.stock'), count: stock.length },
                    { value: 'batches' as const, label: t('tabs.batches'), count: batches.length },
                  ]
                : []),
            ]}
          >
            {(tab === 'stock' || tab === 'batches') && (
              <SearchBox
                label={t('stock.search')}
                value={query}
                onValueChange={setQuery}
                className="sm:max-w-sm"
              />
            )}
            {tab === 'stock' && lowCount > 0 && (
              <Notice tone="warn" title={t('stock.lowNote', { count: lowCount })} />
            )}
            {tab === 'batches' && heldCount > 0 && (
              <Notice tone="danger" title={t('batch.heldCount', { count: heldCount })} />
            )}
            <Panel isFlush>
              <DataState {...board} onRetry={board.reload}>
                {table}
              </DataState>
            </Panel>
          </CountTabs>
        </div>
        <SidePanel title={t('tabs.batches')} isOpen={!!batchId} onClose={() => setBatchId(null)}>
          {batchId && <BatchPanel key={batchId} batchId={batchId} onChange={reload} />}
        </SidePanel>
      </div>

      {opened && isWaiting(opened) && (
        <DispenseDialog visit={opened} onClose={closeDialog} onDone={finish} />
      )}
      {dialog?.kind === 'receive' && (
        <ReceiveDialog medicine={dialog.medicine} onClose={closeDialog} onDone={finish} />
      )}
      {dialog?.kind === 'count' && (
        <CountDialog batch={dialog.batch} onClose={closeDialog} onDone={finish} />
      )}
    </StaffPage>
  );
}

export default askedPage('visit', PharmacyPage);
