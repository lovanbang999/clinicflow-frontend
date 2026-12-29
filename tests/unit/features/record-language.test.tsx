import { render, renderHook, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';
import { loadPaperTexts, PaperLanguage } from '@/components/clinic/PaperLanguage';
import { PrintSheet } from '@/components/clinic/PrintSheet';
import { officialText } from '@/features/catalogue/api/translations';
import { useRecordedTexts } from '@/features/lab/hooks/useRecordedTexts';
import { useMedicineUse } from '@/features/medical-records/hooks/useMedicineUse';
import { officialFrequency } from '@/features/medical-records/utils/prescription';

const inLanguage = async (locale: 'vi' | 'en') => {
  const { messages } = await loadPaperTexts(locale);
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <NextIntlClientProvider locale={locale} messages={messages}>
        {children}
      </NextIntlClientProvider>
    );
  };
};

describe('a prescription', () => {
  const chosen = {
    dosage: '500mg',
    frequency: officialFrequency('TWICE_DAILY'),
    routeCode: 'ORAL',
    frequencyCode: 'TWICE_DAILY',
    timingCode: 'AFTER_MEAL',
  };

  it('is recorded in Vietnamese and read in the language on screen', async () => {
    expect(chosen.frequency).toMatch(/ngày/i);
    const { result } = renderHook(useMedicineUse, { wrapper: await inLanguage('en') });
    expect(result.current(chosen)).toMatch(/500mg/);
    expect(result.current(chosen)).not.toMatch(/ngày/i);
  });

  it('never translates what a doctor typed', async () => {
    const { result } = renderHook(useMedicineUse, { wrapper: await inLanguage('en') });
    expect(result.current({ dosage: '1 viên', frequency: 'Sáng 1, tối 1' })).toBe('1 viên, Sáng 1, tối 1');
  });
});

it('shows a recorded lab answer in English and leaves free text alone', async () => {
  const { result } = renderHook(useRecordedTexts, { wrapper: await inLanguage('en') });
  const [option] = result.current.options('stable');
  expect(option.value).toBe('Ổn định');
  expect(result.current.show(option.value)).toBe(option.label);
  expect(option.label).not.toBe(option.value);
  expect(result.current.show('Theo dõi tại nhà')).toBe('Theo dõi tại nhà');
});

it.each(['vi', 'en'] as const)('signs a printed paper only in Vietnamese (%s)', async (language) => {
  const texts = await loadPaperTexts(language);
  render(
    <PaperLanguage texts={texts}>
      <PrintSheet header="Header" signature="Signed by">
        Body
      </PrintSheet>
    </PaperLanguage>,
  );
  const isTranslation = language === 'en';
  expect(Boolean(screen.queryByText('Signed by'))).toBe(!isTranslation);
  expect(Boolean(screen.queryByText(/Translation for reference/))).toBe(isTranslation);
});

it('edits the Vietnamese text of an entry even when the page shows English', () => {
  const entry = { name: 'Room 1', notes: null, translations: { vi: { name: 'Phòng 1' } } };
  expect(officialText(entry, 'name')).toBe('Phòng 1');
  expect(officialText(entry, 'notes')).toBe('');
  expect(officialText({ name: 'Phòng 2' }, 'name')).toBe('Phòng 2');
});
