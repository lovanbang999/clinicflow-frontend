import { useState } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { ConclusionSection } from '@/features/consultation/components/desk/ConclusionSection';
import type { RecordDraft } from '@/features/consultation/hooks/useRecordDraft';
import consult from '../../../messages/en/staff/consult.json';
import ui from '../../../messages/en/ui.json';

function Desk() {
  const [form, setForm] = useState({ followUpDate: '2099-05-20' });
  const draft = {
    form,
    set: (next: object) => setForm({ ...form, ...next }),
  } as unknown as RecordDraft;
  return <ConclusionSection draft={draft} canEdit onTransfer={() => {}} />;
}

it('keeps the box of a saved follow-up day while another day is typed', () => {
  render(
    <NextIntlClientProvider locale="en" messages={{ consult, ui }}>
      <Desk />
    </NextIntlClientProvider>,
  );
  const box = screen.getByLabelText(consult.followUp.date);
  fireEvent.change(box, { target: { value: '21/0' } });
  expect(box.isConnected).toBe(true);
  expect(box).toHaveProperty('value', '21/0');
});
