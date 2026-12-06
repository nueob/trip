import { create } from 'zustand';
import type { SeasonPref } from '../types';

const read = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const write = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* 사생활 보호 모드 등 */
  }
};

const VALID: SeasonPref[] = ['auto', 'spring', 'summer', 'autumn', 'winter'];

interface PrefsState {
  season: SeasonPref;
  setSeason(s: SeasonPref): void;
}

export const usePrefs = create<PrefsState>((set) => ({
  season: (VALID as string[]).includes(read('tp.season') || '') ? (read('tp.season') as SeasonPref) : 'auto',
  setSeason(season) {
    write('tp.season', season);
    set({ season });
  },
}));
