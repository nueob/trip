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

export type HeadFont = 'james' | 'jua' | 'gothic';
export const HEAD_FONTS: Record<HeadFont, { label: string; css: string }> = {
  james: { label: '제임스네일체', css: "'TimesNewJames', Jua, 'Pretendard Variable', sans-serif" },
  jua: { label: '주아체', css: "Jua, 'Pretendard Variable', sans-serif" },
  gothic: { label: '기본 고딕', css: "'Pretendard Variable', Pretendard, -apple-system, sans-serif" },
};
export interface TextPrefs {
  headFont: HeadFont;
  /** 제목 글씨 배율 (0.8~1.4) */
  headScale: number;
  /** 본문 글씨 배율 (0.85~1.3) */
  bodyScale: number;
}
export const TEXT_DEFAULT: TextPrefs = { headFont: 'james', headScale: 1, bodyScale: 1 };
export const HEAD_RANGE = [0.8, 1.4] as const;
export const BODY_RANGE = [0.85, 1.3] as const;

const clamp = (v: unknown, [lo, hi]: readonly [number, number], d: number) => {
  const n = typeof v === 'number' && isFinite(v) ? v : d;
  return Math.min(hi, Math.max(lo, Math.round(n * 100) / 100));
};
/** 저장된 값이 깨졌거나 범위를 벗어나도 안전한 값으로 */
export function cleanText(raw: unknown): TextPrefs {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Partial<TextPrefs>;
  return {
    headFont: o.headFont && o.headFont in HEAD_FONTS ? o.headFont : TEXT_DEFAULT.headFont,
    headScale: clamp(o.headScale, HEAD_RANGE, 1),
    bodyScale: clamp(o.bodyScale, BODY_RANGE, 1),
  };
}
const readText = (): TextPrefs => {
  try {
    return cleanText(JSON.parse(read('tp.text') || '{}'));
  } catch {
    return TEXT_DEFAULT;
  }
};

interface PrefsState {
  season: SeasonPref;
  setSeason(s: SeasonPref): void;
  text: TextPrefs;
  setText(p: Partial<TextPrefs>): void;
  resetText(): void;
}

export const usePrefs = create<PrefsState>((set) => ({
  season: (VALID as string[]).includes(read('tp.season') || '') ? (read('tp.season') as SeasonPref) : 'auto',
  setSeason(season) {
    write('tp.season', season);
    set({ season });
  },
  text: readText(),
  setText(p) {
    set((s) => {
      const text = cleanText({ ...s.text, ...p });
      write('tp.text', JSON.stringify(text));
      return { text };
    });
  },
  resetText() {
    write('tp.text', JSON.stringify(TEXT_DEFAULT));
    set({ text: TEXT_DEFAULT });
  },
}));
