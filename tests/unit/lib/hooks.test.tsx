import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useToggleSet } from '@/hooks/useToggleSet';

const { toastError, translate } = vi.hoisted(() => ({
  toastError: vi.fn(),
  translate: Object.assign((key: string) => key, { has: () => true }),
}));
vi.mock('sonner', () => ({ toast: { error: toastError, success: vi.fn() } }));
vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams() }));
vi.mock('next-intl', () => ({ useTranslations: () => translate }));

beforeEach(() => toastError.mockClear());

describe('useToggleSet', () => {
  it('toggles and clears values', () => {
    const { result } = renderHook(() => useToggleSet<string>());
    act(() => result.current.toggle('a'));
    act(() => result.current.toggle('b'));
    act(() => result.current.toggle('a'));
    expect([...result.current.values]).toEqual(['b']);
    act(() => result.current.clear());
    expect(result.current.values.size).toBe(0);
  });
});
