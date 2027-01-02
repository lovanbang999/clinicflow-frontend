import { fireEvent, render as draw, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { expect, it, vi } from 'vitest';
import { Button } from '@/components/core/Button';
import { DayCalendar } from '@/components/core/DayCalendar';
import { DayStepper } from '@/components/core/DayStepper';
import { FileButton } from '@/components/core/FileButton';
import { TimeSlots } from '@/components/core/TimeSlots';
import { FormDialog } from '@/components/core/FormDialog';
import { DateField, DateTimeField } from '@/components/core/fields';
import ui from '../../../../messages/en/ui.json';

const render = (page: React.ReactElement) =>
  draw(page, {
    wrapper: ({ children }) => (
      <NextIntlClientProvider locale="en" messages={{ ui }}>
        {children}
      </NextIntlClientProvider>
    ),
  });

it('cannot be pressed twice while it is saving', () => {
  const onClick = vi.fn();
  render(
    <Button isBusy onClick={onClick}>
      Save
    </Button>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  expect(onClick).not.toHaveBeenCalled();
});

it('puts free times under morning and afternoon', () => {
  const onValueChange = vi.fn();
  const labels = { morning: 'Morning', afternoon: 'Afternoon' };
  const { rerender } = render(
    <TimeSlots
      times={['08:00', '12:00']}
      value="08:00"
      onValueChange={onValueChange}
      labels={labels}
      empty="Full"
    />,
  );
  expect(screen.getByText('Morning').parentElement?.textContent).toBe('Morning08:00');
  expect(screen.getByText('Afternoon').parentElement?.textContent).toBe('Afternoon12:00');
  fireEvent.click(screen.getByRole('radio', { name: '12:00' }));
  expect(onValueChange).toHaveBeenCalledWith('12:00');

  rerender(
    <TimeSlots times={[]} value="" onValueChange={onValueChange} labels={labels} empty="Full" />,
  );
  expect(screen.getByText('Full')).toBeTruthy();
});

it('goes a day back or forward, and never to an empty day', () => {
  const onValueChange = vi.fn();
  render(
    <DayStepper
      value="2026-12-28"
      previous="2026-12-27"
      next="2026-12-29"
      onValueChange={onValueChange}
      labels={{ day: 'Day', previous: 'Before', next: 'After' }}
    />,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Before' }));
  fireEvent.click(screen.getByRole('button', { name: 'After' }));
  fireEvent.change(screen.getByLabelText('Day'), { target: { value: '' } });
  expect(onValueChange.mock.calls).toEqual([['2026-12-27'], ['2026-12-29']]);
});

it('shows each appointment once and says which one was pressed', () => {
  const onSelect = vi.fn();
  render(
    <DayCalendar
      label="Appointments"
      columns={[
        { id: 'a', title: 'Room 1', closed: [{ from: 420, to: 480, label: 'Closed' }] },
        { id: 'b', title: 'Room 2', closed: [] },
      ]}
      entries={[{ id: '1', columnId: 'b', start: 540, title: '09:00 Mai' }]}
      dayStart={420}
      dayEnd={660}
      selectedId="1"
      onSelect={onSelect}
    />,
  );
  const entry = screen.getByRole('button', { name: '09:00 Mai' });
  expect(entry.getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(entry);
  expect(onSelect).toHaveBeenCalledWith('1');
});

it('hands over the chosen files', () => {
  const onFiles = vi.fn();
  const { container } = render(
    <FileButton accept="application/pdf" onFiles={onFiles}>
      Choose
    </FileButton>,
  );
  const file = new File(['x'], 'x.pdf');
  fireEvent.change(container.querySelector('input')!, { target: { files: [file] } });
  expect(onFiles).toHaveBeenCalledWith([file]);
});

it('gives a moment only when the day and the time are both there', () => {
  const onValueChange = vi.fn();
  render(<DateTimeField label="When" value="2026-12-28T09:30" onValueChange={onValueChange} />);
  const day = screen.getByLabelText('When');
  fireEvent.change(day, { target: { value: '28/1' } });
  expect(onValueChange).toHaveBeenLastCalledWith('');
  fireEvent.change(day, { target: { value: '29/12/2026' } });
  expect(onValueChange).toHaveBeenLastCalledWith('2026-12-29T09:30');
  fireEvent.change(screen.getByLabelText('When, time'), { target: { value: '' } });
  expect(onValueChange).toHaveBeenLastCalledWith('');
});

it('does not send a form with half a date in it', () => {
  const onSubmit = vi.fn();
  render(
    <FormDialog isOpen onOpenChange={vi.fn()} title="Plan" submitLabel="Save" onSubmit={onSubmit}>
      <DateField label="Due" value="" onValueChange={vi.fn()} />
    </FormDialog>,
  );
  const box = screen.getByLabelText('Due');
  fireEvent.change(box, { target: { value: '31/1' } });
  fireEvent.click(screen.getByText('Save'));
  expect(onSubmit).not.toHaveBeenCalled();
  expect(document.activeElement).toBe(box);
  fireEvent.change(box, { target: { value: '' } });
  fireEvent.click(screen.getByText('Save'));
  expect(onSubmit).toHaveBeenCalledOnce();
});
