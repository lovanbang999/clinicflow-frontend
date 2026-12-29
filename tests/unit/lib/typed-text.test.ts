import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { keepTypedText } from '@/lib/typed-text';

const field = (id: string) => document.getElementById(id) as HTMLInputElement;
const FORM = '<input id="name"><input id="secret" type="password"><input id="agree" type="checkbox">';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

it('puts back what was typed once the other language is on screen, but no password', () => {
  document.documentElement.lang = 'vi';
  document.body.innerHTML = FORM;
  field('name').value = 'Mai';
  field('secret').value = 'hidden';
  field('agree').checked = true;

  keepTypedText('en');
  document.body.innerHTML = FORM;
  vi.advanceTimersByTime(200);
  expect(field('name').value).toBe('');

  document.documentElement.lang = 'en';
  vi.advanceTimersByTime(200);
  expect(field('name').value).toBe('Mai');
  expect(field('agree').checked).toBe(true);
  expect(field('secret').value).toBe('');
});
