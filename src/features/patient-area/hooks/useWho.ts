'use client';

import { create } from 'zustand';

/** Whose papers are on screen. Kept while moving between the pages, forgotten on reload. */
const useStore = create<{ who: string | null; pick: (who: string | null) => void }>((set) => ({
  who: null,
  pick: (who) => set({ who }),
}));

interface Owned {
  patientProfileId: string;
}

/** Null means the whole family. */
export function useWho(people: readonly { id: string }[] = []) {
  const { who, pick } = useStore();
  // Somebody else may have signed in, or the relative was removed
  const current = people.some(({ id }) => id === who) ? who : null;
  return {
    who: current,
    pick,
    ofWho: <T extends Owned>(rows: readonly T[]) =>
      current ? rows.filter((row) => row.patientProfileId === current) : [...rows],
  };
}
