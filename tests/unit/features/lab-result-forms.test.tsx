import type { ComponentType } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { EchoForm } from '@/features/lab/components/forms/EchoForm';
import { EndoscopyForm } from '@/features/lab/components/forms/EndoscopyForm';
import { FunctionalForm } from '@/features/lab/components/forms/FunctionalForm';
import { ImagingForm } from '@/features/lab/components/forms/ImagingForm';
import { TableLabForm } from '@/features/lab/components/forms/TableLabForm';
import type { BaseFormProps } from '@/features/lab/components/forms/types';

vi.mock('next-intl', () => ({
  useTranslations: () => Object.assign((key: string) => key, { has: () => false }),
}));
vi.mock('@/lib/api/client', () => ({ apiClient: {} }));

const NOTE = 'No abnormality seen.\nReview in 3 months.';

const FORMS: [string, ComponentType<BaseFormProps>, string, string][] = [
  ['ImagingForm', ImagingForm, 'Chest X-ray', 'conclusion'],
  ['EchoForm', EchoForm, 'Ultrasound', 'description'],
  ['EndoscopyForm', EndoscopyForm, 'Endoscopy', 'description'],
  ['FunctionalForm (ECG)', FunctionalForm, 'ECG', 'description'],
  ['FunctionalForm (spirometry)', FunctionalForm, 'Spirometry', 'description'],
  ['TableLabForm', TableLabForm, 'Blood count', 'generalComment'],
];

function renderForm(
  Form: ComponentType<BaseFormProps>,
  serviceName: string,
  props: Partial<BaseFormProps>
) {
  return render(
    <Form
      orderId="order-1"
      order={{ id: 'order-1', service: { name: serviceName, labFormType: serviceName === 'Spirometry' ? 'SPIROMETRY' : undefined } } as BaseFormProps['order']}
      isCompleted={false}
      initialResultText=""
      initialFileUrl=""
      initialIsAbnormal={false}
      initialAbnormalNote=""
      onSave={vi.fn()}
      isSubmitting={false}
      {...props}
    />
  );
}

const field = (container: HTMLElement, name: string) =>
  container.querySelector<HTMLInputElement>(`[name="${name}"]`);

it.each(FORMS)('%s puts a plain text result in the notes field', (_, Form, service, notes) => {
  const { container } = renderForm(Form, service, { initialResultText: NOTE });

  expect(field(container, notes)).toHaveValue(NOTE);
});

it.each(FORMS)('%s does not treat a bare number as saved fields', (_, Form, service, notes) => {
  const { container } = renderForm(Form, service, { initialResultText: '120' });

  expect(field(container, notes)).toHaveValue('120');
});

it.each(FORMS)('%s still loads the fields it saved', (_, Form, service, notes) => {
  const { container } = renderForm(Form, service, {
    initialResultText: JSON.stringify({ [notes]: 'Saved note' }),
  });

  expect(field(container, notes)).toHaveValue('Saved note');
});

it('does not show default measurements as if they had been recorded', () => {
  const { container } = renderForm(FunctionalForm, 'ECG', { initialResultText: NOTE });

  expect(field(container, 'heartRate')).toHaveValue(null);
});

it('keeps the default measurements on a new result', () => {
  const { container } = renderForm(FunctionalForm, 'ECG', {});

  expect(field(container, 'heartRate')).toHaveValue(75);
});

it('keeps a plain text blood result marked as abnormal', async () => {
  renderForm(TableLabForm, 'Blood count', { initialResultText: NOTE, initialIsAbnormal: true });

  expect(await screen.findByText('forms.general.tableLabSystemAbnormal')).toBeInTheDocument();
});

it('marks a blood result as abnormal from the typed values', async () => {
  const { container } = renderForm(TableLabForm, 'Blood count', {});

  fireEvent.change(field(container, 'results.0.value')!, { target: { value: '20' } });
  await waitFor(() =>
    expect(screen.getByText('forms.general.tableLabSystemAbnormal')).toBeInTheDocument()
  );

  fireEvent.change(field(container, 'results.0.value')!, { target: { value: '5' } });
  await waitFor(() =>
    expect(screen.queryByText('forms.general.tableLabSystemAbnormal')).not.toBeInTheDocument()
  );
});

it('does not call a blood test normal before any value is entered', () => {
  const { container } = renderForm(TableLabForm, 'Blood count', {});
  expect(screen.getByText('forms.general.tableLabSystemPending')).toBeInTheDocument();

  fireEvent.change(field(container, 'results.0.value')!, { target: { value: '5' } });
  expect(screen.getByText('forms.general.tableLabSystemNormal')).toBeInTheDocument();
});
