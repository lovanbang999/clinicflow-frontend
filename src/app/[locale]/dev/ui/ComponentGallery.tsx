'use client';

import { useId, useState, type ComponentProps } from 'react';
import { CalendarBlankIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { BackLink, TextButton, TextLink } from '@/components/core/TextLink';
import { TimeSlots } from '@/components/core/TimeSlots';
import { Surface } from '@/components/core/Surface';
import { Panel } from '@/components/core/Panel';
import { FileButton } from '@/components/core/FileButton';
import { DayCalendar } from '@/components/core/DayCalendar';
import { DayStepper } from '@/components/core/DayStepper';
import { ChoiceTile } from '@/components/core/ChoiceTile';
import { DateField, DateTimeField, PasswordField } from '@/components/core/fields';
import { MoneyRow } from '@/components/clinic/MoneyRow';
import { PatientBanner } from '@/components/clinic/PatientBanner';
import { PrintButton } from '@/components/clinic/PrintButton';
import { PrintSheet } from '@/components/clinic/PrintSheet';
import { QueueBoard } from '@/components/clinic/QueueBoard';
import { ReferenceRange } from '@/components/clinic/ReferenceRange';
import { StationTile, type Station } from '@/components/clinic/StationTile';
import { STATUS, type StatusKind } from '@/components/clinic/status';
import { StatusBadge } from '@/components/clinic/StatusBadge';
import { VisitTrack } from '@/components/clinic/VisitTrack';
import { WaitTime } from '@/components/clinic/WaitTime';
import { Avatar } from '@/components/core/Avatar';
import { Badge, type BadgeVariant } from '@/components/core/Badge';
import { BirthDateInput } from '@/components/core/BirthDateInput';
import { Button } from '@/components/core/Button';
import { Checkbox } from '@/components/core/Checkbox';
import { ConnectionNotice } from '@/components/core/ConnectionNotice';
import { DataState } from '@/components/core/DataState';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Icon } from '@/components/core/Icon';
import { InlineError } from '@/components/core/InlineError';
import { Input } from '@/components/core/Input';
import { Label } from '@/components/core/Label';
import { MoneyInput } from '@/components/core/MoneyInput';
import { SearchBox } from '@/components/core/SearchBox';
import { SegmentedControl } from '@/components/core/SegmentedControl';
import { SelectBox } from '@/components/core/SelectBox';
import { Switch } from '@/components/core/Switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/core/Textarea';

const BUTTONS = [
  'default',
  'secondary',
  'destructive',
  'ghost',
  'link',
  'soft',
  'danger',
  'warn',
  'secondary-danger',
  'on-tint',
] as const;
const SIZES = ['sm', 'default', 'lg'] as const;
const BADGES: BadgeVariant[] = [
  'default',
  'secondary',
  'waiting',
  'live',
  'lab',
  'warn',
  'done',
  'destructive',
  'prio',
];
const STATIONS: Station[] = ['RECEPTION', 'CASHIER', 'VITALS', 'DOCTOR', 'LAB', 'PHARMACY'];
const PATIENTS = [
  { id: '1', label: 'Tran Thi Mai', detail: 'BN-000124' },
  { id: '2', label: 'Le Van Binh', detail: 'BN-000388' },
];
const noop = () => {};

interface ComponentGalleryProps {
  colours: string[];
  queueWords: ComponentProps<typeof QueueBoard>['words'];
}

export function ComponentGallery({ colours, queueWords }: ComponentGalleryProps) {
  return (
    <main className="grid min-h-dvh grid-cols-1 xl:grid-cols-2">
      {(['paper', 'dark'] as const).map((theme) => (
        <div key={theme} data-theme={theme} className="min-w-0 bg-canvas p-6 text-foreground">
          <h1 className="mb-6 text-2xl font-bold">{theme === 'paper' ? 'Light' : 'Dark'}</h1>
          <div className="grid grid-cols-1 gap-8">
            <Colours names={colours} />
            <Buttons />
            <Labels />
            <Fields />
            <Choices />
            <Calendar />
            <Containers />
            <States />
            <Clinic />
            <Section title="Queue board">
              <QueueBoard
                className="rounded-2xl"
                words={queueWords}
                rooms={[
                  {
                    id: '1',
                    name: ['Phong kham 1', 'Room 1'],
                    current: 'A012',
                    next: ['A013', 'A014'],
                  },
                  {
                    id: '2',
                    name: ['Phong kham 2', 'Room 2'],
                    current: null,
                    next: [],
                  },
                ]}
              />
            </Section>
          </div>
        </div>
      ))}
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      <Surface className="grid grid-cols-1 gap-4">{children}</Surface>
    </section>
  );
}

const Row = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-wrap items-center gap-3">{children}</div>
);

function Colours({ names }: { names: string[] }) {
  return (
    <Section title="Colours">
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
        {names.map((name) => (
          <li key={name} className="flex items-center gap-2 text-xs">
            <span
              className="size-9 shrink-0 rounded-lg border border-border"
              style={{ background: `var(--${name})` }}
            />
            {name}
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Buttons() {
  return (
    <Section title="Buttons">
      {BUTTONS.map((variant) => (
        <Row key={variant}>
          {SIZES.map((size) => (
            <Button key={size} variant={variant} size={size}>
              {variant}
            </Button>
          ))}
          <Button variant={variant} disabled>
            disabled
          </Button>
        </Row>
      ))}
      <Row>
        <Button>
          <PlusIcon aria-hidden /> With icon
        </Button>
        <Button size="icon" variant="secondary" aria-label="Delete">
          <TrashIcon aria-hidden />
        </Button>
        <Button variant="secondary" onClick={() => toast.success('Saved')}>
          Success toast
        </Button>
        <Button variant="secondary" onClick={() => toast.error('Not saved')}>
          Error toast
        </Button>
        <PrintButton label="Print" onPrint={noop} />
        <Button isBusy>Saving</Button>
        <FileButton accept="image/*" variant="secondary" onFiles={noop}>
          Choose a file
        </FileButton>
      </Row>
    </Section>
  );
}

function Labels() {
  return (
    <Section title="Badges and icons">
      <Row>
        {BADGES.map((variant) => (
          <Badge key={variant} variant={variant}>
            {variant}
          </Badge>
        ))}
      </Row>
      {(Object.keys(STATUS) as StatusKind[]).map((kind) => (
        <Row key={kind}>
          <span className="w-16 text-xs text-muted-foreground">{kind}</span>
          {Object.keys(STATUS[kind]).map((status) => (
            <StatusBadge key={status} kind={kind} status={status as never} />
          ))}
        </Row>
      ))}
      <Row>
        <Icon icon={CalendarBlankIcon} label="Regular" />
        <Icon icon={CalendarBlankIcon} active label="Active" />
        <Avatar name="Tran Thi Mai" />
      </Row>
    </Section>
  );
}

function Fields() {
  const [money, setMoney] = useState<number | null>(1250000);
  const [born, setBorn] = useState('1948-03-12');
  const [query, setQuery] = useState('');
  const [choice, setChoice] = useState('1');
  const [day, setDay] = useState('2026-12-28');
  const [view, setView] = useState<'day' | 'week'>('day');

  return (
    <Section title="Fields">
      <div className="grid gap-4 sm:grid-cols-2">
        <Label className="grid gap-2">
          Normal
          <Input placeholder="Placeholder" />
        </Label>
        <Label className="grid gap-2">
          Disabled
          <Input disabled value="Cannot change" readOnly />
        </Label>
        <div className="grid gap-2">
          <Label className="grid gap-2">
            Wrong
            <Input aria-invalid defaultValue="abc" />
          </Label>
          <InlineError>What is wrong, right here</InlineError>
        </div>
        <Label className="grid gap-2">
          Money
          <MoneyInput value={money} onValueChange={setMoney} />
        </Label>
        <BirthDateInput label="Date of birth" value={born} onValueChange={setBorn} />
        <SelectBox
          aria-label="Select"
          value={choice}
          onValueChange={setChoice}
          options={[
            { value: '1', label: 'First' },
            { value: '2', label: 'Second' },
          ]}
        />
        <DateField label="Date" value={day} onValueChange={setDay} />
        <DateTimeField label="Day and time" value="2026-12-28T09:30" onValueChange={noop} />
        <PasswordField
          label="Password"
          value={query}
          onValueChange={setQuery}
          autoComplete="current-password"
        />
      </div>
      <Textarea aria-label="Long text" placeholder="Long text" />
      <SearchBox
        label="Search patients"
        value={query}
        onValueChange={setQuery}
        suggestions={PATIENTS.filter(({ label }) =>
          label.toLowerCase().includes(query.toLowerCase()),
        )}
        onSelect={({ label }) => setQuery(label)}
      />
      <Row>
        <SegmentedControl
          label="View"
          value={view}
          onValueChange={setView}
          options={[
            { value: 'day', label: 'Day' },
            { value: 'week', label: 'Week' },
          ]}
        />
        <Switch aria-label="Off" />
        <Switch aria-label="On" defaultChecked />
        <Checkbox aria-label="Off" />
        <Checkbox aria-label="On" defaultChecked />
      </Row>
    </Section>
  );
}

const TIMES = ['08:00', '08:30', '09:00', '13:30', '14:00'];

function Choices() {
  const [time, setTime] = useState('08:30');
  const [room, setRoom] = useState('1');
  // The page is drawn twice, and each half is a group of its own
  const name = useId();
  return (
    <Section title="Choices, links, cards">
      <fieldset className="grid gap-2 sm:grid-cols-2">
        {['1', '2'].map((number) => (
          <ChoiceTile
            key={number}
            name={name}
            value={number}
            checked={room === number}
            onChange={() => setRoom(number)}
          >
            Room {number}
          </ChoiceTile>
        ))}
      </fieldset>
      <TimeSlots
        times={TIMES}
        value={time}
        onValueChange={setTime}
        labels={{ morning: 'Morning', afternoon: 'Afternoon' }}
      />
      <Row>
        <BackLink href="/">Back</BackLink>
        <TextLink href="/">Link</TextLink>
        <TextButton onClick={noop}>Text button</TextButton>
      </Row>
      <div className="grid gap-3 sm:grid-cols-3">
        {(['raised', 'outlined', 'large'] as const).map((look) => (
          <Surface key={look} look={look}>
            {look}
          </Surface>
        ))}
      </div>
      <Panel title="Panel" actions={<Button size="sm">Action</Button>}>
        A card with a title
      </Panel>
    </Section>
  );
}

function Calendar() {
  const [day, setDay] = useState('2026-12-28');
  const [selected, setSelected] = useState<string | null>('2');
  return (
    <Section title="Calendar">
      <DayStepper
        value={day}
        onValueChange={setDay}
        previous="2026-12-27"
        next="2026-12-29"
        labels={{ day: 'Day', previous: 'Day before', next: 'Day after' }}
      />
      <DayCalendar
        label="Appointments"
        columns={[
          {
            id: 'a',
            title: 'Room 1',
            closed: [{ from: 420, to: 480, label: 'Closed' }],
          },
          { id: 'b', title: 'Room 2', closed: [] },
        ]}
        entries={[
          { id: '1', columnId: 'a', start: 480, title: '08:00 Tran Thi Mai' },
          {
            id: '2',
            columnId: 'a',
            start: 540,
            title: '09:00 Le Van Binh',
            tone: 'warn',
            note: 'Late',
          },
          {
            id: '3',
            columnId: 'b',
            start: 510,
            title: '08:30 Tran Thi Mai',
            tone: 'quiet',
          },
        ]}
        dayStart={420}
        dayEnd={660}
        now={530}
        selectedId={selected}
        onSelect={setSelected}
      />
    </Section>
  );
}

function Containers() {
  return (
    <Section title="Tabs, table, dialog">
      <Tabs defaultValue="one">
        <TabsList>
          <TabsTrigger value="one">First</TabsTrigger>
          <TabsTrigger value="two">Second</TabsTrigger>
        </TabsList>
        <TabsContent value="one">First panel</TabsContent>
        <TabsContent value="two">Second panel</TabsContent>
      </Tabs>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Patient</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {PATIENTS.map(({ id, label }) => (
            <TableRow key={id}>
              <TableCell>{label}</TableCell>
              <TableCell>
                <StatusBadge kind="booking" status="CHECKED_IN" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="secondary" className="justify-self-start">
            Open dialog
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dialog</DialogTitle>
            <DialogDescription>On a phone it comes up from the bottom.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Section>
  );
}

function States() {
  const states = [
    { name: 'Loading', data: null, isLoading: true, error: null },
    { name: 'Empty', data: [], isLoading: false, error: null },
    {
      name: 'Failed',
      data: null,
      isLoading: false,
      error: new Error('failed'),
    },
    { name: 'Data', data: ['One', 'Two'], isLoading: false, error: null },
  ];
  return (
    <Section title="States">
      {states.map(({ name, ...state }) => (
        <div key={name} className="border-b border-border pb-4 last:border-0">
          <p className="text-xs text-muted-foreground">{name}</p>
          <DataState<string[]> {...state} onRetry={noop}>
            {(items) => <p>{items.join(', ')}</p>}
          </DataState>
        </div>
      ))}
      <ConnectionNotice isLost onReload={noop} />
    </Section>
  );
}

function Clinic() {
  const t = useTranslations('domain.print');
  return (
    <Section title="Clinic">
      {[['Penicillin'], [], null].map((allergies, index) => (
        <PatientBanner
          key={index}
          name="Tran Thi Mai"
          gender="FEMALE"
          dateOfBirth="1948-03-12"
          code="BN-000124"
          allergies={allergies}
        />
      ))}
      <div className="grid gap-3 sm:grid-cols-3">
        {STATIONS.map((station, index) => (
          <StationTile
            key={station}
            station={station}
            count={index}
            isLate={index === 3}
            hint="12"
          />
        ))}
      </div>
      <VisitTrack
        steps={['CHECK_IN', 'PAYMENT', 'VITALS', 'CONSULTATION', 'CONCLUSION', 'PHARMACY']}
        current="VITALS"
      />
      <Row>
        <WaitTime minutes={6} />
        <WaitTime minutes={20} />
        <WaitTime minutes={34} />
      </Row>
      <div>
        <ReferenceRange name="Glucose" value={7.8} unit="mmol/L" low={3.9} high={6.4} />
        <ReferenceRange name="Hemoglobin" value={135} unit="g/L" low={120} high={160} />
      </div>
      <div>
        <MoneyRow label="Consultation" amount={250000} />
        <MoneyRow label="Total" amount={250000} isTotal />
      </div>
      <PrintSheet
        header={<b>Seedwell Clinic</b>}
        signature={<p className="text-right">Signature</p>}
      >
        {t('page')}
      </PrintSheet>
    </Section>
  );
}
