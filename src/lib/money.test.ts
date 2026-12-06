import { describe, expect, it } from 'vitest';
import { norm } from '../data/normalize';
import { linkExp, nights, stayFor } from './bookings';
import { byCategory, byDate, dateLabel, krw, totalKrw } from './money';

const trip = () =>
  norm({ id: 't', title: 'x', start: '2026-05-01', end: '2026-05-03', cur: 'JPY', rate: 9, days: [] });

describe('가계부', () => {
  it('krw는 현지통화에 환율을 곱한다', () => {
    const t = trip();
    expect(krw(t, { cur: 'JPY', amount: 1000 })).toBe(9000);
    expect(krw(t, { cur: 'KRW', amount: 1000 })).toBe(1000);
  });
  it('날짜별 합계는 여행 전을 맨 앞에 묶는다', () => {
    const t = trip();
    t.expenses = [
      { id: '1', amount: 100, cur: 'KRW', cat: 'food', title: '', date: '2026-05-02', pay: '', memo: '' },
      { id: '2', amount: 200, cur: 'KRW', cat: 'air', title: '', date: '2026-03-01', pay: '', memo: '' },
      { id: '3', amount: 300, cur: 'KRW', cat: 'air', title: '', date: '2026-04-01', pay: '', memo: '' },
      { id: '4', amount: 50, cur: 'KRW', cat: 'food', title: '', date: '', pay: '', memo: '' },
    ];
    expect(byDate(t)).toEqual([
      ['pre', 500],
      ['2026-05-02', 100],
      ['none', 50],
    ]);
    expect(byCategory(t)[0]).toEqual(['air', 500]);
    expect(totalKrw(t)).toBe(650);
    expect(dateLabel(t, '2026-05-02')).toBe('2일차');
    expect(dateLabel(t, 'pre')).toBe('여행 전');
  });
});

describe('예약 ↔ 가계부 연동', () => {
  it('반영 체크 시 만들고, 금액을 바꾸면 고치고, 끄면 지운다', () => {
    const t = trip();
    const f = { id: 'f1', airline: 'A', no: 'A1', from: 'ICN', to: 'NRT', dep: '2026-04-20T09:00', arr: '', pnr: '', seat: '', price: '320,000', cur: 'KRW', tob: true };
    linkExp(t, f, 'flight');
    expect(t.expenses).toHaveLength(1);
    expect(t.expenses[0]).toMatchObject({ ref: 'f1', amount: 320000, cat: 'air', date: '2026-04-20', title: '항공 ICN→NRT' });
    const id = t.expenses[0].id;
    t.expenses[0].pay = '현금';
    linkExp(t, { ...f, price: 400000 }, 'flight');
    expect(t.expenses).toHaveLength(1);
    expect(t.expenses[0]).toMatchObject({ id, amount: 400000, pay: '현금' });
    linkExp(t, { ...f, tob: false }, 'flight');
    expect(t.expenses).toHaveLength(0);
  });
  it('금액이 비면 지출을 만들지 않는다', () => {
    const t = trip();
    linkExp(t, { id: 's', name: 'H', checkin: '2026-05-01', checkout: '2026-05-03', addr: '', conf: '', price: '', cur: 'JPY', tob: true, inPlan: true, lat: null, lng: null }, 'stay');
    expect(t.expenses).toHaveLength(0);
  });
  it('stayFor와 nights', () => {
    const t = trip();
    t.stays = [{ id: 's', name: 'H', checkin: '2026-05-01', checkout: '2026-05-03', addr: '', conf: '', price: '', cur: 'JPY', tob: true, inPlan: true, lat: null, lng: null }];
    expect(stayFor(t, 0)?.name).toBe('H');
    expect(stayFor(t, 1)?.name).toBe('H');
    expect(stayFor(t, 2)).toBeUndefined();
    expect(nights(t.stays[0])).toBe(2);
  });
});

describe('기차·입장권·식당 예약', () => {
  it('가계부 반영과 분류', () => {
    const t = norm({ id: 't', rate: 9, tickets: [{ kind: 'nope', title: 'USJ' }] });
    expect(t.tickets[0]).toMatchObject({ kind: 'attraction', people: 1, tob: true });
    const k = { ...t.tickets[0], kind: 'train' as const, from: '신오사카', to: '도쿄', date: '2026-05-02', price: 14000, cur: 'JPY' };
    linkExp(t, k, 'ticket');
    expect(t.expenses[0]).toMatchObject({ ref: k.id, cat: 'move', amount: 14000, title: '기차 신오사카→도쿄', date: '2026-05-02' });
    linkExp(t, { ...k, kind: 'restaurant', title: '이치란' }, 'ticket');
    expect(t.expenses).toHaveLength(1);
    expect(t.expenses[0]).toMatchObject({ cat: 'food', title: '식당 이치란' });
    linkExp(t, { ...k, tob: false }, 'ticket');
    expect(t.expenses).toHaveLength(0);
  });
});
