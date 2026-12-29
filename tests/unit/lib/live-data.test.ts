import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { LOST_AFTER_MS, RELOAD_WHILE_LOST_MS, useLiveData } from '@/hooks/useLiveData';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

function setup() {
  const reload = vi.fn();
  const hook = renderHook(({ isConnected }) => useLiveData(isConnected, reload), {
    initialProps: { isConnected: true },
  });
  const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
  return { ...hook, reload, wait };
}

it('ignores a short break, then says that the board stands still', () => {
  const { result, rerender, wait } = setup();
  rerender({ isConnected: false });
  wait(LOST_AFTER_MS - 1);
  expect(result.current.isLost).toBe(false);
  wait(1);
  expect(result.current.isLost).toBe(true);
});

it('keeps loading while the connection is away and once more when it is back', () => {
  const { result, rerender, reload, wait } = setup();
  expect(reload).not.toHaveBeenCalled();
  rerender({ isConnected: false });
  wait(RELOAD_WHILE_LOST_MS * 2);
  expect(reload).toHaveBeenCalledTimes(2);
  rerender({ isConnected: true });
  expect(reload).toHaveBeenCalledTimes(3);
  expect(result.current.isLost).toBe(false);
});
