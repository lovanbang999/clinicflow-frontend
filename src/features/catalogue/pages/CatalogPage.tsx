'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { PlusIcon } from '@phosphor-icons/react';
import { CountTabs } from '@/components/core/CountTabs';
import { FormDialog } from '@/components/core/FormDialog';
import { Notice } from '@/components/core/Notice';
import { Panel } from '@/components/core/Panel';
import { StaffPage } from '@/components/clinic/StaffPage';
import { Pagination } from '@/components/core/Pagination';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { EmptyState } from '@/components/core/EmptyState';
import { Icon } from '@/components/core/Icon';
import { SearchBox } from '@/components/core/SearchBox';
import { visitsApi } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';
import { useBoard } from '@/hooks/useBoard';
import { useDebounce } from '@/hooks/useDebounce';
import { useDoctorName } from '@/hooks/useDoctorName';
import { Link } from '@/i18n/navigation';
import { withoutAccents } from '@/lib/utils/helpers';
import { priceListApi, type PricedMedicine, type PricedService } from '../api/price-list';
import { FeeTable } from '../components/FeeTable';
import { GroupsDialog } from '../components/GroupsDialog';
import { MedicineDialog } from '../components/MedicineDialog';
import { MedicineTable } from '../components/MedicineTable';
import { MissingTranslations } from '../components/MissingTranslations';
import { PriceDialog, type Priced } from '../components/PriceDialog';
import { RowActions } from '../components/RowActions';
import { ServiceDialog } from '../components/ServiceDialog';
import { ServiceTable } from '../components/ServiceTable';

type Tab = 'services' | 'medicines' | 'doctors' | 'procedures';
type Dialog =
  | { kind: 'price'; item: Priced }
  | { kind: 'service'; service: PricedService | null; isProcedure: boolean }
  | { kind: 'medicine'; medicine: PricedMedicine | null }
  | { kind: 'groups' }
  | { kind: 'stop'; name: string; stop: () => Promise<unknown> };

const matches = (text: string, search: string) =>
  withoutAccents(text).includes(withoutAccents(search.trim()));

/** What the clinic offers and sells, and the one price for each that every station uses. */
export default function CatalogPage() {
  const t = useTranslations('catalog');
  const doctorName = useDoctorName();
  const { run, isBusy } = useAction();
  const [tab, setTab] = useState<Tab>('services');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [needsLimits, setNeedsLimits] = useState(false);
  const medicineSearch = useDebounce(search, 300);

  const services = useBoard(() => priceListApi.services());
  const doctors = useBoard(() => priceListApi.doctors());
  const medicines = useBoard(
    () => priceListApi.medicines({ search: medicineSearch.trim() || undefined, page }),
    [medicineSearch, page],
  );
  const flow = useBoard(() => visitsApi.flowConfig());

  const [tests, procedures] = useMemo(() => {
    const all = services.data ?? [];
    return [
      all.filter(({ isProcedure }) => !isProcedure),
      all.filter(({ isProcedure }) => isProcedure),
    ];
  }, [services.data]);

  const find = (text: string) => {
    setSearch(text);
    setPage(1);
  };
  const close = () => setDialog(null);
  const reload = () => {
    void services.reload();
    void doctors.reload();
    void medicines.reload();
  };
  const finish = () => {
    close();
    reload();
  };
  const resume = (save: () => Promise<unknown>) =>
    run(save, { done: t('stop.resumed'), then: reload });

  const tabs = [
    { value: 'services', label: t('tabs.services'), count: services.data && tests.length },
    { value: 'medicines', label: t('tabs.medicines'), count: medicines.data?.pagination.total },
    { value: 'doctors', label: t('tabs.doctors'), count: doctors.data?.length },
    { value: 'procedures', label: t('tabs.procedures'), count: services.data && procedures.length },
  ] as const;

  const serviceActions = (service: PricedService) => {
    const setActive = (isActive: boolean) => () =>
      priceListApi.changeService(service.id, { isActive });
    return (
      <RowActions
        name={service.name}
        isActive={service.isActive}
        onPrice={() =>
          setDialog({
            kind: 'price',
            item: { kind: 'SERVICE', id: service.id, name: service.name },
          })
        }
        onEdit={() => setDialog({ kind: 'service', service, isProcedure: service.isProcedure })}
        onStop={() => setDialog({ kind: 'stop', name: service.name, stop: setActive(false) })}
        onResume={() => void resume(setActive(true))}
      />
    );
  };

  const medicineActions = (medicine: PricedMedicine) => {
    const name = [medicine.genericName, medicine.concentration].filter(Boolean).join(' ');
    const setActive = (isActive: boolean) => () =>
      priceListApi.changeMedicine(medicine.id, { isActive });
    return (
      <RowActions
        name={name}
        isActive={medicine.isActive}
        onPrice={() =>
          setDialog({ kind: 'price', item: { kind: 'MEDICINE', id: medicine.id, name } })
        }
        onEdit={() => setDialog({ kind: 'medicine', medicine })}
        onStop={() => setDialog({ kind: 'stop', name, stop: setActive(false) })}
        onResume={() => void resume(setActive(true))}
      />
    );
  };

  const serviceList = (isProcedure: boolean) => (
    <DataState
      {...services}
      data={
        services.data &&
        (isProcedure ? procedures : tests).filter(({ name }) => matches(name, search))
      }
      onRetry={services.reload}
      empty={<EmptyState title={t('none')} />}
    >
      {(rows) => (
        <ServiceTable
          label={t(isProcedure ? 'tabs.procedures' : 'tabs.services')}
          rows={rows}
          isProcedure={isProcedure}
          isBusy={isBusy}
          onOnline={(service, bookableOnline) =>
            run(() => priceListApi.changeService(service.id, { bookableOnline }), {
              done: t(bookableOnline ? 'nowOnline' : 'nowOffline'),
              then: () => void services.reload(),
            })
          }
          actions={serviceActions}
        />
      )}
    </DataState>
  );

  const addButton = () => {
    if (tab === 'doctors') {
      return (
        <Button asChild>
          <Link href="/staff/team">{t('doctors.add')}</Link>
        </Button>
      );
    }
    const isMedicine = tab === 'medicines';
    const isProcedure = tab === 'procedures';
    return (
      <>
        {!isMedicine && (
          <Button variant="outline" onClick={() => setDialog({ kind: 'groups' })}>
            {t('groups.open')}
          </Button>
        )}
        <Button
          onClick={() =>
            setDialog(
              isMedicine
                ? { kind: 'medicine', medicine: null }
                : { kind: 'service', service: null, isProcedure },
            )
          }
        >
          <Icon icon={PlusIcon} size={18} />
          {t(isMedicine ? 'medicine.add' : isProcedure ? 'service.addProcedure' : 'service.add')}
        </Button>
      </>
    );
  };

  return (
    <StaffPage title={t('title')} subtitle={t('subtitle')} actions={addButton()}>
      <MissingTranslations types={['service', 'medicine']} onSaved={reload} />
      {needsLimits && (
        <Notice tone="warn" title={t('service.limitsTitle')}>
          {t('service.limitsText')}
        </Notice>
      )}
      <CountTabs
        label={t('views')}
        tabs={tabs.map((one) => ({ ...one, count: one.count ?? undefined }))}
        value={tab}
        onValueChange={(next) => {
          setTab(next);
          find('');
        }}
      >
        {tab !== 'doctors' && (
          <SearchBox
            value={search}
            onValueChange={find}
            label={t('search')}
            className="w-full sm:max-w-sm"
          />
        )}
        {tab === 'procedures' && flow.data && !flow.data.procedures && (
          <Notice tone="info" title={t('proceduresOff')} />
        )}
        <Panel isFlush>
          {tab === 'services' && serviceList(false)}
          {tab === 'procedures' && serviceList(true)}
          {tab === 'medicines' && (
            <DataState
              {...medicines}
              onRetry={medicines.reload}
              isEmpty={({ medicines: rows }) => rows.length === 0}
              empty={<EmptyState title={t('none')} />}
            >
              {({ medicines: rows, pagination }) => (
                <>
                  <MedicineTable rows={rows} actions={medicineActions} />
                  {pagination.totalPages > 1 && (
                    <Pagination
                      page={pagination.page}
                      totalPages={pagination.totalPages}
                      onPageChange={setPage}
                      previousLabel={t('previous')}
                      nextLabel={t('next')}
                    >
                      {t('page', pagination)}
                    </Pagination>
                  )}
                </>
              )}
            </DataState>
          )}
          {tab === 'doctors' && (
            <DataState {...doctors} onRetry={doctors.reload}>
              {(rows) => (
                <FeeTable
                  rows={rows}
                  onPrice={({ id, fullName }) =>
                    setDialog({
                      kind: 'price',
                      item: { kind: 'CONSULTATION', id, name: doctorName(fullName) },
                    })
                  }
                />
              )}
            </DataState>
          )}
        </Panel>
      </CountTabs>

      {dialog?.kind === 'price' && (
        <PriceDialog item={dialog.item} onClose={close} onDone={finish} />
      )}
      {dialog?.kind === 'service' && (
        <ServiceDialog
          service={dialog.service}
          isProcedure={dialog.isProcedure}
          onClose={close}
          onDone={(hasNewParameters) => {
            finish();
            setNeedsLimits(hasNewParameters);
          }}
        />
      )}
      {dialog?.kind === 'medicine' && (
        <MedicineDialog medicine={dialog.medicine} onClose={close} onDone={finish} />
      )}
      {dialog?.kind === 'groups' && <GroupsDialog onClose={close} onDone={finish} />}
      {dialog?.kind === 'stop' && (
        <FormDialog
          isOpen
          onOpenChange={close}
          title={t('stop.title', { name: dialog.name })}
          description={t('stop.text')}
          submitLabel={t('actions.stop')}
          isDestructive
          isBusy={isBusy}
          onSubmit={() => run(dialog.stop, { done: t('stop.done'), then: finish })}
        />
      )}
    </StaffPage>
  );
}
