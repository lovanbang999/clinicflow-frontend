import { renderHook } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { expect, it } from 'vitest';
import en from '../../../messages/en/errors.json';
import { useErrorText } from '@/hooks/useErrorText';
import { ApiError } from '@/lib/api/client';

const { result } = renderHook(() => useErrorText(), {
  wrapper: ({ children }) => (
    <NextIntlClientProvider locale="en" messages={{ errors: en } as never}>
      {children}
    </NextIntlClientProvider>
  ),
});
const { errorText, fieldErrors } = result.current;

it('says what went wrong with the numbers of the backend', () => {
  const error = new ApiError({ messageCode: 'AUTH.LOGIN.LOCKED', params: { minutes: 15 } });
  expect(errorText(error)).toBe('Too many wrong passwords. Try again in 15 minutes.');
});

it('falls back to the status, and then to a general text', () => {
  expect(errorText(new ApiError({ messageCode: 'NEW.CODE', statusCode: 403 }))).toBe(en.HTTP['403']);
  expect(errorText(new Error('Prisma: connection refused'))).toBe(en.GENERIC);
  expect(errorText({ code: 'ERR_NETWORK' })).toBe(en.NETWORK.ERROR);
});

it('gives one text per field of a refused form', () => {
  const error = new ApiError({
    messageCode: 'VALIDATION.FAILED',
    errors: [
      { field: 'email', code: 'VALIDATION.IS_EMAIL' },
      { field: 'email', code: 'VALIDATION.IS_NOT_EMPTY' },
      { field: 'phone', code: 'VALIDATION.NEW_RULE' },
    ],
  });
  expect(fieldErrors(error)).toEqual({ email: en.VALIDATION.IS_EMAIL, phone: en.VALIDATION.INVALID });
});
