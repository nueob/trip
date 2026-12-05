import { create } from 'zustand';
import type { Trip } from '../types';
import { repo } from '../data';
import { norm } from '../data/normalize';
import { seedImport } from '../data/seedImport';
import { toast, useUi } from './uiStore';

interface TripState {
  trips: Record<string, Trip>;
  ready: boolean;
  saveMsg: string;
  init(): Promise<void>;
  /** 여행을 고친다. fn은 사본을 직접 바꾸면 된다. undoMsg를 주면 되돌리기 토스트를 띄운다 */
  update(id: string, fn: (t: Trip) => void | boolean, undoMsg?: string): void;
  put(t: Trip): void;
  remove(id: string): void;
}

const SAVE_DELAY = 300;
const timers: Record<string, ReturnType<typeof setTimeout>> = {};

function schedule(id: string) {
  clearTimeout(timers[id]);
  timers[id] = setTimeout(async () => {
    const t = useTrips.getState().trips[id];
    try {
      if (t) await repo.put(t);
      else await repo.remove(id);
      useTrips.setState({ saveMsg: '이 브라우저에 저장돼요' });
    } catch (e) {
      const full = e instanceof DOMException && e.name === 'QuotaExceededError';
      const msg = full ? '저장 공간이 가득 찼어요. 지난 여행을 지워 주세요.' : '저장하지 못했어요. 다시 시도해 주세요.';
      useTrips.setState({ saveMsg: msg });
      toast(msg);
    }
  }, SAVE_DELAY);
}

// 탭을 닫기 전에 밀린 저장을 바로 보낸다
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => {
    for (const id of Object.keys(timers)) {
      clearTimeout(timers[id]);
      const t = useTrips.getState().trips[id];
      void (t ? repo.put(t) : repo.remove(id));
      delete timers[id];
    }
  });
}

let initP: Promise<void> | null = null;

export const useTrips = create<TripState>((set, get) => ({
  trips: {},
  ready: false,
  saveMsg: '불러오는 중…',
  init() {
    if (initP) return initP;
    initP = (async () => {
      let list: Trip[] = [];
      try {
        list = await repo.list();
      } catch {
        set({ saveMsg: '이 브라우저에서는 저장소를 열 수 없어요' });
      }
      const trips: Record<string, Trip> = {};
      list.forEach((t) => (trips[t.id] = t));
      // 첫 실행 가져오기가 끝난 뒤에 ready로 둔다 (주소로 바로 연 여행이 홈으로 튕기지 않게)
      let added: Trip[] = [];
      try {
        added = await seedImport(repo, new Set(Object.keys(trips)));
        added.forEach((t) => (trips[t.id] = t));
      } catch {
        /* 가져오기 실패는 조용히 넘어간다 */
      }
      set((s) => ({ trips: { ...trips, ...s.trips }, ready: true, saveMsg: s.saveMsg === '불러오는 중…' ? '이 브라우저에 저장돼요' : s.saveMsg }));
      if (added.length) toast(`야놀자 여행 ${added.length}개를 가져왔어요`);
    })();
    return initP;
  },
  update(id, fn, undoMsg) {
    const cur = get().trips[id];
    if (!cur) return;
    const next = structuredClone(cur);
    if (fn(next) === false) return;
    const fixed = norm(next);
    fixed.updated = Date.now();
    set((s) => ({ trips: { ...s.trips, [id]: fixed } }));
    schedule(id);
    if (undoMsg) {
      toast(undoMsg, () => {
        set((s) => ({ trips: { ...s.trips, [id]: { ...cur, updated: Date.now() } } }));
        schedule(id);
        useUi.getState().hideToast();
      });
    }
  },
  put(t) {
    const fixed = norm(t);
    fixed.updated = Date.now();
    set((s) => ({ trips: { ...s.trips, [fixed.id]: fixed } }));
    schedule(fixed.id);
  },
  remove(id) {
    set((s) => {
      const next = { ...s.trips };
      delete next[id];
      return { trips: next };
    });
    schedule(id);
  },
}));

