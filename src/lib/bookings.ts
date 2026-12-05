import type { Flight, Stay, Trip } from '../types';
import { dateOf } from './date';
import { uid } from './id';
import { toNum } from './money';

/**
 * 예약(항공/숙소)의 '가계부에 반영'에 맞춰 지출을 만들고, 고치고, 지운다.
 * 지출의 ref가 예약 id를 가리킨다. trip.expenses를 직접 바꾼다.
 */
export function linkExp(t: Trip, b: Flight | Stay, kind: 'flight' | 'stay'): void {
  const i = t.expenses.findIndex((e) => e.ref === b.id);
  const amt = toNum(b.price) || 0;
  if (!b.tob || !amt) {
    if (i >= 0) t.expenses.splice(i, 1);
    return;
  }
  const prev = i >= 0 ? t.expenses[i] : null;
  const f = b as Flight;
  const s = b as Stay;
  const e = {
    id: prev ? prev.id : uid(),
    ref: b.id,
    amount: amt,
    cur: b.cur || 'KRW',
    cat: kind === 'flight' ? ('air' as const) : ('stay' as const),
    title: kind === 'flight' ? `항공 ${f.from}→${f.to}` : `숙소 ${s.name}`,
    date: kind === 'flight' ? (f.dep || '').slice(0, 10) : s.checkin || '',
    pay: prev ? prev.pay : '카드',
    memo: prev ? prev.memo : '',
  };
  if (i >= 0) t.expenses[i] = e;
  else t.expenses.push(e);
}

/** i일차 밤에 묵는 숙소 (체크인 ≤ 그날 < 체크아웃) */
export function stayFor(t: Trip, i: number): Stay | undefined {
  const d = dateOf(t, i);
  return d ? t.stays.find((s) => s.checkin && s.checkout && s.checkin <= d && d < s.checkout) : undefined;
}

export function nights(s: Pick<Stay, 'checkin' | 'checkout'>): number {
  if (!s.checkin || !s.checkout) return 0;
  const a = s.checkin.split('-').map(Number);
  const b = s.checkout.split('-').map(Number);
  return Math.round((new Date(b[0], b[1] - 1, b[2]).getTime() - new Date(a[0], a[1] - 1, a[2]).getTime()) / 864e5);
}
