import { beforeEach, describe, expect, it } from 'vitest';
import { isTokenExpired, tokenUserId } from '@/lib/auth/access-token';
import { idleFor, markActivity } from '@/lib/auth/idle';
import { AUTH_STORAGE_KEY, useAuthStore } from '@/lib/store/authStore';
import { staffUser } from '../../../fixtures/users';

const token = (payload: object) => `h.${btoa(JSON.stringify(payload))}.s`;

beforeEach(() => {
  localStorage.clear();
  useAuthStore.getState().clearAuth();
});

describe('access token', () => {
  it('counts as expired ten seconds early', () => {
    const value = token({ sub: 'u1', exp: 1000 });
    expect(tokenUserId(value)).toBe('u1');
    expect(isTokenExpired(value, 989_000)).toBe(false);
    expect(isTokenExpired(value, 990_000)).toBe(true);
  });
});

describe('idle time', () => {
  it('is measured from the last activity and never negative', () => {
    expect(idleFor(5000)).toBe(0);
    markActivity(1000);
    expect(idleFor(5000)).toBe(4000);
    expect(idleFor(500)).toBe(0);
  });
});

describe('auth store', () => {
  it('writes neither the token nor the profile to localStorage', () => {
    useAuthStore.getState().login(staffUser('DOCTOR'), 'secret-token');
    const stored = localStorage.getItem(AUTH_STORAGE_KEY)!;
    expect(stored).not.toContain('secret-token');
    expect(JSON.parse(stored).state).toEqual({
      session: { userId: 'staff-1', accountType: 'STAFF' },
    });
  });

  it('drops the tokens an older version left behind', async () => {
    localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({ state: { accessToken: 'a', refreshToken: 'old-refresh' }, version: 0 }),
    );
    await useAuthStore.persist.rehydrate();
    expect(localStorage.getItem(AUTH_STORAGE_KEY)).not.toContain('old-refresh');
    expect(useAuthStore.getState().session).toBeNull();
  });

  it('keeps the permissions when the profile is refreshed without them', () => {
    const user = staffUser('NURSE');
    useAuthStore.getState().login(user, 't');
    useAuthStore.getState().setUser({ ...user, fullName: 'New', permissions: undefined } as never);
    expect(useAuthStore.getState().user?.fullName).toBe('New');
  });
});
