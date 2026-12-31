'use client';

import { useEffect } from 'react';
import { create } from 'zustand';
import { settingsApi, type PrintedClinicProfile } from '@/features/settings/api/settings';

const EMPTY: PrintedClinicProfile = {};
const useStore = create<{ profile: PrintedClinicProfile | null }>(() => ({ profile: null }));
let pending: Promise<void> | null = null;

function load() {
  pending ??= settingsApi
    .getClinicProfile()
    .then((profile) => useStore.setState({ profile }))
    // Documents fall back to the built-in text. The next page tries again.
    .catch(() => undefined)
    .finally(() => {
      pending = null;
    });
}

/** After saving. The answer only holds what was changed. */
export function setClinicProfile(change: PrintedClinicProfile) {
  useStore.setState(({ profile }) => ({ profile: profile && { ...profile, ...change } }));
}

/**
 * Clinic details for printed documents. Pages that print call this too, so the
 * details are ready before the print window opens.
 */
export function useClinicProfile(): PrintedClinicProfile {
  const profile = useStore((state) => state.profile);

  useEffect(() => {
    if (!profile) load();
  }, [profile]);

  return profile ?? EMPTY;
}
