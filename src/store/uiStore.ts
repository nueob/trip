import { create } from 'zustand';
import type { Expense, Flight, Place, ShopItem, Stay, Ticket } from '../types';

export type Draft =
  | { kind: 'place'; tripId: string; id?: string; day: number; from?: number; data: Partial<Place> }
  | { kind: 'flight'; tripId: string; id?: string; data: Partial<Flight> }
  | { kind: 'stay'; tripId: string; id?: string; data: Partial<Stay> }
  | { kind: 'exp'; tripId: string; id?: string; data: Partial<Expense> }
  | { kind: 'ticket'; tripId: string; id?: string; data: Partial<Ticket> }
  | { kind: 'shop'; tripId: string; id?: string; data: Partial<ShopItem> }
  | { kind: 'trip-new' }
  | { kind: 'del-trip'; tripId: string };

interface ToastState {
  msg: string;
  undo?: () => void;
  key: number;
}

interface UiState {
  draft: Draft | null;
  /** 지도에서 위치 찍는 중 (시트는 잠시 숨김) */
  picking: boolean;
  /** 찍은 위치를 넣을 칸: '' = lat/lng, '2' = lat2/lng2 (기차 도착역) */
  pickKey: '' | '2';
  toast: ToastState | null;
  /** 일정 탭에서 고른 일차 (-1 = 전체) */
  day: number;
  setDay(d: number): void;
  openSheet(d: Draft): void;
  patchDraft(data: object, extra?: object): void;
  closeSheet(): void;
  startPick(key?: '' | '2'): void;
  endPick(ll?: { lat: number; lng: number }): void;
  showToast(msg: string, undo?: () => void): void;
  hideToast(): void;
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useUi = create<UiState>((set, get) => ({
  draft: null,
  picking: false,
  pickKey: '',
  toast: null,
  day: -1,
  setDay: (day) => set({ day }),
  openSheet: (d) => set({ draft: d, picking: false }),
  patchDraft: (data, extra) => {
    const d = get().draft;
    if (!d || !('data' in d)) return;
    set({ draft: { ...d, ...(extra || {}), data: { ...d.data, ...data } } as Draft });
  },
  closeSheet: () => set({ draft: null, picking: false }),
  startPick: (key = '') => set({ picking: true, pickKey: key }),
  endPick: (ll) => {
    const k = get().pickKey;
    if (ll) get().patchDraft({ ['lat' + k]: +ll.lat.toFixed(6), ['lng' + k]: +ll.lng.toFixed(6) });
    set({ picking: false });
  },
  showToast: (msg, undo) => {
    clearTimeout(toastTimer);
    set({ toast: { msg, undo, key: Date.now() } });
    toastTimer = setTimeout(() => set({ toast: null }), 5000);
  },
  hideToast: () => {
    clearTimeout(toastTimer);
    set({ toast: null });
  },
}));

export const toast = (msg: string, undo?: () => void) => useUi.getState().showToast(msg, undo);
