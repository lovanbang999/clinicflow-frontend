'use client';

import { useTranslations } from 'next-intl';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import type { AppMessages } from '@/i18n/messages';
import { cn } from '@/lib/utils';
import type { Report, Sums } from '../api/management';
import { shareOf } from '../utils';

type ColumnName = keyof AppMessages['reports']['columns'];
export type ReportView = keyof AppMessages['reports']['tabs'];

/** `null` leaves a cell empty: the number does not exist for this row. */
type Cell = string | number | null;

interface ViewColumn {
  name: ColumnName;
  as: 'text' | 'count' | 'money' | 'percent';
  /** Left out on a phone, where only the most important ones fit. */
  isExtra?: boolean;
}

interface ViewData {
  columns: ViewColumn[];
  rows: { id: string; cells: Cell[] }[];
  total: Cell[];
}

const SUM_COLUMNS: ViewColumn[] = [
  { name: 'visits', as: 'count' },
  { name: 'consultation', as: 'money', isExtra: true },
  { name: 'services', as: 'money', isExtra: true },
  { name: 'medicine', as: 'money', isExtra: true },
  { name: 'other', as: 'money', isExtra: true },
  { name: 'discount', as: 'money', isExtra: true },
  { name: 'refunded', as: 'money', isExtra: true },
  { name: 'net', as: 'money' },
];

const sumCells = (sums: Sums): Cell[] => [
  sums.visits,
  sums.consultation,
  sums.services,
  sums.medicine,
  sums.other,
  sums.discount,
  sums.refunded,
  sums.net,
];

/** One breakdown of the same money. The last row is always the total of the receipts. */
export function ReportTable({ report, view }: { report: Report; view: ReportView }) {
  const t = useTranslations('reports');
  const tMethod = useTranslations('domain.payment');
  const format = useFormat();
  const doctorName = useDoctorName();
  const { total } = report;
  const sum = <T,>(rows: T[], value: (row: T) => number) => rows.reduce((all, row) => all + value(row), 0);

  const views: Record<ReportView, () => ViewData> = {
    days: () => ({
      columns: [{ name: 'day', as: 'text' }, ...SUM_COLUMNS],
      rows: report.days.map(({ key, ...sums }) => ({
        id: key,
        cells: [`${format.weekday(key)}, ${format.date(key)}`, ...sumCells(sums)],
      })),
      total: [t('total'), ...sumCells(total)],
    }),
    months: () => ({
      columns: [{ name: 'month', as: 'text' }, ...SUM_COLUMNS],
      rows: report.months.map(({ key, ...sums }) => ({
        id: key,
        cells: [format.monthYear(`${key}-15`), ...sumCells(sums)],
      })),
      total: [t('total'), ...sumCells(total)],
    }),
    doctors: () => ({
      columns: [
        { name: 'doctor', as: 'text' },
        { name: 'visits', as: 'count' },
        { name: 'consultation', as: 'money', isExtra: true },
        { name: 'ordered', as: 'money', isExtra: true },
        { name: 'net', as: 'money' },
      ],
      rows: report.doctors.map(({ doctorId, doctorName: name, without, visits, consultation, services, net }) => ({
        id: doctorId ?? without ?? 'none',
        cells: without
          ? [t(`without.${without}`), null, null, null, net]
          : [doctorName(name), visits, consultation, services, net],
      })),
      total: [
        t('total'),
        total.visits,
        sum(report.doctors, ({ without, consultation }) => (without ? 0 : consultation)),
        sum(report.doctors, ({ without, services }) => (without ? 0 : services)),
        total.net,
      ],
    }),
    services: () => ({
      columns: [
        { name: 'service', as: 'text' },
        { name: 'kind', as: 'text', isExtra: true },
        { name: 'count', as: 'count' },
        { name: 'discount', as: 'money', isExtra: true },
        { name: 'net', as: 'money' },
        { name: 'share', as: 'percent', isExtra: true },
      ],
      rows: report.services.map(({ kind, serviceId, serviceName, count, discount, net }, index) => ({
        id: `${kind}-${serviceId ?? index}`,
        cells: [serviceName ?? t(`kinds.${kind}`), t(`kinds.${kind}`), count, discount, net, shareOf(net, total.net)],
      })),
      total: [t('total'), null, sum(report.services, ({ count }) => count), total.discount, total.net, total.net ? 100 : null],
    }),
    methods: () => ({
      columns: [
        { name: 'method', as: 'text' },
        { name: 'payments', as: 'count' },
        { name: 'net', as: 'money' },
        { name: 'share', as: 'percent', isExtra: true },
      ],
      rows: report.methods.map(({ method, count, net }) => ({
        id: method,
        cells: [tMethod(method), count, net, shareOf(net, total.net)],
      })),
      total: [t('total'), sum(report.methods, ({ count }) => count), total.net, total.net ? 100 : null],
    }),
  };

  const { columns, rows, total: totals } = views[view]();
  const show = (cell: Cell, { as }: ViewColumn) => {
    if (cell === null) return null;
    if (as === 'money') return format.money(cell);
    if (as === 'percent') return `${format.number(cell)}%`;
    return as === 'count' ? format.number(cell) : cell;
  };
  const styleOf = ({ as, isExtra }: ViewColumn) =>
    cn(as !== 'text' && 'text-right whitespace-nowrap tabular-nums', isExtra && 'max-lg:hidden print:table-cell');

  return (
    <Table aria-label={t(`tabs.${view}`)}>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          {columns.map((column) => (
            <TableHead key={column.name} className={styleOf(column)}>
              {t(`columns.${column.name}`)}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(({ id, cells }) => (
          <TableRow key={id}>
            {columns.map((column, index) => (
              <TableCell key={column.name} className={cn(styleOf(column), index === 0 && 'font-medium')}>
                {show(cells[index], column)}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow className="hover:bg-transparent">
          {columns.map((column, index) => (
            <TableCell key={column.name} className={cn(styleOf(column), 'font-semibold')}>
              {show(totals[index], column)}
            </TableCell>
          ))}
        </TableRow>
      </TableFooter>
    </Table>
  );
}
