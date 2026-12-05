import type { Expense, ExpenseCat, Trip } from '../types';
import { diffDays, fmtD } from './date';

export const toNum = (v: unknown) => parseFloat(String(v ?? '').replace(/,/g, ''));

/** 지출 → 원화 */
export const krw = (t: Pick<Trip, 'rate'>, e: Pick<Expense, 'cur' | 'amount'>) =>
  e.cur === 'KRW' ? +e.amount || 0 : (+e.amount || 0) * (t.rate || 0);

export const won = (n: number) => Math.round(n || 0).toLocaleString('ko-KR') + '원';
export const fmtN = (n: unknown) => (toNum(n) || 0).toLocaleString('ko-KR', { maximumFractionDigits: 2 });

export const totalKrw = (t: Trip) => t.expenses.reduce((s, e) => s + krw(t, e), 0);

export function byCategory(t: Trip): [ExpenseCat, number][] {
  const m: Partial<Record<ExpenseCat, number>> = {};
  t.expenses.forEach((e) => (m[e.cat] = (m[e.cat] || 0) + krw(t, e)));
  return (Object.entries(m) as [ExpenseCat, number][]).sort((a, b) => b[1] - a[1]);
}

/** 날짜별 합계. 'pre' = 여행 전, 'none' = 날짜 없음 */
export function byDate(t: Trip): [string, number][] {
  const m: Record<string, number> = {};
  t.expenses.forEach((e) => {
    const k = e.date && t.start && e.date < t.start ? 'pre' : e.date || 'none';
    m[k] = (m[k] || 0) + krw(t, e);
  });
  return Object.entries(m).sort(([a], [b]) =>
    a === 'pre' ? -1 : b === 'pre' ? 1 : a === 'none' ? 1 : b === 'none' ? -1 : a.localeCompare(b),
  );
}

export function dateLabel(t: Trip, k: string): string {
  if (k === 'pre') return '여행 전';
  if (k === 'none') return '날짜 없음';
  if (t.start) {
    const i = diffDays(t.start, k);
    if (i !== null && i >= 0 && i < t.days.length) return `${i + 1}일차`;
  }
  return fmtD(k);
}

/** 최근 날짜가 위로 오는 날짜별 묶음 */
export function groupByDate(t: Trip): [string, Expense[]][] {
  const g = new Map<string, Expense[]>();
  [...t.expenses]
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .forEach((e) => {
      const k = e.date || '';
      if (!g.has(k)) g.set(k, []);
      g.get(k)!.push(e);
    });
  return [...g.entries()];
}
