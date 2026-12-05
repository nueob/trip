import type { Day, Trip } from '../types';

/**
 * 장소를 위/아래로 한 칸 옮긴다. 첫 장소에서 위로 → 이전 일차 끝,
 * 마지막 장소에서 아래로 → 다음 일차 맨 앞. 바뀌었으면 true.
 */
export function moveStep(days: Day[], d: number, k: number, dir: -1 | 1): boolean {
  const its = days[d]?.items;
  if (!its || k < 0 || k >= its.length) return false;
  const j = k + dir;
  if (j >= 0 && j < its.length) {
    [its[k], its[j]] = [its[j], its[k]];
    return true;
  }
  if (j < 0 && d > 0) {
    days[d - 1].items.push(its.splice(k, 1)[0]);
    return true;
  }
  if (j >= its.length && d < days.length - 1) {
    days[d + 1].items.unshift(its.splice(k, 1)[0]);
    return true;
  }
  return false;
}

/** 장소 하나를 (일차, 위치)로 옮긴다. 드래그 앤 드롭용 */
export function moveTo(days: Day[], from: { d: number; k: number }, to: { d: number; k: number }): boolean {
  const src = days[from.d]?.items;
  const dst = days[to.d]?.items;
  if (!src || !dst || from.k < 0 || from.k >= src.length) return false;
  if (from.d === to.d && from.k === to.k) return false;
  const [it] = src.splice(from.k, 1);
  const k = Math.max(0, Math.min(to.k, dst.length));
  dst.splice(k, 0, it);
  return true;
}

export function findPlace(t: Trip, id: string): { d: number; k: number } | null {
  for (let d = 0; d < t.days.length; d++) {
    const k = t.days[d].items.findIndex((p) => p.id === id);
    if (k >= 0) return { d, k };
  }
  return null;
}

export const placeCount = (t: Trip) => t.days.reduce((s, d) => s + d.items.length, 0);
export const missingLL = (t: Trip) => t.days.flatMap((d) => d.items).filter((p) => !Number.isFinite(p.lat) || !Number.isFinite(p.lng));
