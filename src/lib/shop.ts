import type { ShopItem, Trip } from '../types';
import { krw } from './money';

/** 쇼핑 합계(원화): 가격 × 수량. 전체 / 산 것 / 남은 것 */
export function shopTotals(t: Trip) {
  let all = 0;
  let bought = 0;
  for (const s of t.shopping) {
    const v = s.price ? krw(t, { cur: s.cur, amount: s.price * s.qty }) : 0;
    all += v;
    if (s.done) bought += v;
  }
  return { all, bought, left: all - bought, n: t.shopping.length, nDone: t.shopping.filter((s) => s.done).length };
}

/** 안 산 것 먼저, 그다음 산 것 (각자 넣은 순서 유지) */
export const shopOrder = (list: ShopItem[]) => [...list.filter((s) => !s.done), ...list.filter((s) => s.done)];
