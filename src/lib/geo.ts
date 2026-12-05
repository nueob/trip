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

/** 일차 동선 구글맵 길찾기 링크 (경유지 최대 9개) */
export function gRoute(items: { lat: number | null; lng: number | null }[]): string {
  const p = items.filter(hasLL).map((x) => `${x.lat},${x.lng}`);
  if (p.length < 2) return '';
  const w = p.slice(1, -1).slice(0, 9).join('|');
  return (
    'https://www.google.com/maps/dir/?api=1&origin=' +
    p[0] +
    '&destination=' +
    p[p.length - 1] +
    (w ? '&waypoints=' + encodeURIComponent(w) : '') +
    '&travelmode=transit'
  );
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
