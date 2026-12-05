// YYYY-MM-DD 문자열은 항상 로컬 날짜로 다룬다. new Date('2026-05-01')은 UTC로 파싱되므로 쓰지 않는다.
import type { Trip } from '../types';

const pad = (n: number) => String(n).padStart(2, '0');

/** Date → 로컬 YYYY-MM-DD */
export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** YYYY-MM-DD(뒤에 시간이 붙어도 됨) → 로컬 자정 Date */
export function pd(s: string | null | undefined): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || '');
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}

export function addDays(s: string, n: number): string {
  const d = pd(s);
  if (!d) return '';
  d.setDate(d.getDate() + n);
  return ymd(d);
}

/** 두 날짜 사이 일수 (b - a), DST에도 안전 */
export function diffDays(a: string, b: string): number | null {
  const x = pd(a);
  const y = pd(b);
  if (!x || !y) return null;
  return Math.round((y.getTime() - x.getTime()) / 864e5);
}

const WD = '일월화수목금토';

/** 5.1(금) */
export function fmtD(s: string | null | undefined): string {
  const d = pd(s);
  return d ? `${d.getMonth() + 1}.${d.getDate()}(${WD[d.getDay()]})` : '';
}

export const today = () => ymd(new Date());

export function nDays(t: Pick<Trip, 'start' | 'end' | 'days'>): number {
  const n = t.start && t.end ? diffDays(t.start, t.end) : null;
  return n !== null && n >= 0 ? n + 1 : Math.max(1, t.days.length);
}

export const dateOf = (t: Pick<Trip, 'start'>, i: number) => (t.start ? addDays(t.start, i) : '');

/** D-3 / D-DAY / 여행 중 / 다녀옴 */
export function dday(t: Pick<Trip, 'start' | 'end'>, now: string = today()): string {
  if (!pd(t.start)) return '';
  const n = diffDays(now, t.start)!;
  if (n > 0) return 'D-' + n;
  if (t.end && now <= t.end) return '여행 중';
  if (n === 0) return 'D-DAY';
  return '다녀옴';
}

/** 카드용 기간: 2024. 5.10(금) – 5.14(화) — 해가 바뀌면 끝 날짜에도 연도를 붙인다 */
export function fmtRange(start: string, end: string): string {
  if (!start) return '날짜 미정';
  const y1 = start.slice(0, 4);
  const y2 = (end || start).slice(0, 4);
  return `${y1}. ${fmtD(start)} – ${y2 !== y1 ? y2 + '. ' : ''}${fmtD(end || start)}`;
}

/** 2026-05-01T09:30 → 5.1(금) 09:30 */
export const fmtDT = (s: string) => (s ? `${fmtD(s.slice(0, 10))} ${s.slice(11, 16)}`.trim() : '');
