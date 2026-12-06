import type { LatLng } from '../types';

export const hasLL = (p: { lat?: number | null; lng?: number | null } | null | undefined): p is LatLng =>
  !!p && Number.isFinite(p.lat) && Number.isFinite(p.lng);

/** 빈 값/숫자 아님 → null */
export const nn = (v: unknown): number | null =>
  v === null || v === undefined || v === '' || !Number.isFinite(+(v as number)) ? null : +(v as number);

/** 두 점 사이 직선거리(km) */
export function hav(a: LatLng, b: LatLng): number {
  const r = Math.PI / 180;
  const dA = (b.lat - a.lat) * r;
  const dO = (b.lng - a.lng) * r;
  const x = Math.sin(dA / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dO / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
}

export const km = (d: number) => (d < 1 ? Math.round(d * 1000) + 'm' : d.toFixed(1) + 'km');

/** 좌표 "35.7, 139.8" 또는 구글맵 링크(@lat,lng / !3d!4d / q=) → 좌표 */
export function parseLL(input: string | null | undefined): LatLng | null {
  const s = String(input || '');
  const m =
    /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/.exec(s) ||
    /@(-?\d+\.\d+),(-?\d+\.\d+)/.exec(s) ||
    /[?&](?:q|query|ll|destination)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i.exec(s) ||
    /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/.exec(s);
  if (!m) return null;
  const lat = +m[1];
  const lng = +m[2];
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}

export const llStr = (p: { lat?: number | null; lng?: number | null }) =>
  hasLL(p) ? `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}` : '';

type LL = { lat: number | null; lng: number | null };
const G_DIR = 'https://www.google.com/maps/dir/';
const llq = (p: { lat: number; lng: number }) => `${+p.lat.toFixed(6)},${+p.lng.toFixed(6)}`;

/** 구글맵이 한 번에 받는 장소 수 (출발 + 경유 8 + 도착) */
export const G_MAX_STOPS = 10;

/**
 * 일차 동선 전체를 구글맵에서 순서대로 잇는 링크. 장소가 10곳을 넘으면 묶음으로 나누고,
 * 앞 묶음의 마지막 장소가 다음 묶음의 출발지가 되게 해서 끊기지 않고 이어 볼 수 있다. 지도 글자는 한국어(hl=ko)
 */
export function gRoutes(items: LL[]): string[] {
  const p = items.filter(hasLL).map(llq);
  const out: string[] = [];
  for (let s = 0; s < p.length - 1; s += G_MAX_STOPS - 1) out.push(G_DIR + p.slice(s, s + G_MAX_STOPS).join('/') + '?hl=ko');
  return out;
}

/** 두 장소 사이 대중교통 길찾기 (구글맵은 경유지가 있으면 대중교통을 못 써서 구간별로 따로) */
export function gLeg(a: LL, b: LL): string {
  if (!hasLL(a) || !hasLL(b)) return '';
  return `${G_DIR}?api=1&origin=${llq(a)}&destination=${llq(b)}&travelmode=transit&hl=ko`;
}

/** 장소 사이 직선거리 배열 (앞 장소와 둘 다 위치가 있을 때만)과 합계 */
export function legs(items: { lat: number | null; lng: number | null }[]): { legs: (number | null)[]; total: number } {
  let total = 0;
  const out = items.map((p, k) => {
    if (k === 0) return null;
    const prev = items[k - 1];
    if (!hasLL(p) || !hasLL(prev)) return null;
    const d = hav(prev, p);
    total += d;
    return d;
  });
  return { legs: out, total };
}
