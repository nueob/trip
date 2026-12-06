import { describe, expect, it } from 'vitest';
import { blank } from '../data/normalize';
import { mergePack, parsePack } from './importBookings';

const trip = () => {
  const t = blank();
  t.start = '2026-12-25';
  t.end = '2027-01-02';
  t.days = Array.from({ length: 9 }, () => ({ items: [] }));
  return t;
};
const raw = JSON.stringify({
  flights: [{ no: 'KE077', from: 'ICN', to: 'YYZ', dep: '2026-12-25T10:20', price: 2147300 }],
  stays: [{ name: 'Capsule', checkin: '2026-12-29', checkout: '2027-01-01', conf: '1804' }],
  tickets: [{ kind: 'train', title: 'VIA #60', from: 'A', to: 'B', date: '2026-12-29', time: '', code: 'W' }],
});

describe('예약 붙여넣기', () => {
  it('읽고 합치고, 일정·가계부에 넣는다', () => {
    const t = trip();
    const p = parsePack(raw)!;
    expect(mergePack(t, p)).toEqual({ added: 3, updated: 0 });
    expect(t.expenses.length).toBe(1);
    expect(t.days[4].items.some((x) => x.ref === t.tickets[0].id)).toBe(true);
    expect(t.days[4].items.some((x) => x.ref === t.stays[0].id)).toBe(true);
  });
  it('같은 예약을 다시 넣으면 고친다 (기차 시간 채우기)', () => {
    const t = trip();
    mergePack(t, parsePack(raw)!);
    const p2 = parsePack(JSON.stringify({ tickets: [{ kind: 'train', title: 'VIA #60', from: 'A', to: 'B', date: '2026-12-29', time: '06:40', code: 'W' }] }))!;
    expect(mergePack(t, p2)).toEqual({ added: 0, updated: 1 });
    expect(t.tickets.length).toBe(1);
    expect(t.tickets[0].time).toBe('06:40');
    expect(t.days[4].items.filter((x) => x.ref?.startsWith(t.tickets[0].id)).length).toBe(2);
  });
  it('잘못된 글은 null', () => {
    expect(parsePack('hello')).toBeNull();
    expect(parsePack('{}')).toBeNull();
  });
});

describe('일정·쇼핑 붙여넣기', () => {
  it('날짜로 일차에 넣고, 같은 이름은 고친다', () => {
    const t = trip();
    const p = parsePack(JSON.stringify({ places: [{ date: '2026-12-29', name: '마켓', time: '18:30', cat: 'sight' }, { date: '2030-01-01', name: '밖' }], shopping: [{ name: '시리얼', store: '코스트코', memo: 'a' }] }))!;
    expect(mergePack(t, p)).toEqual({ added: 2, updated: 0 });
    expect(t.days[4].items[0].name).toBe('마켓');
    expect(t.shopping[0].store).toBe('코스트코');
    const p2 = parsePack(JSON.stringify({ shopping: [{ name: '시리얼', store: '코스트코', memo: 'b' }] }))!;
    expect(mergePack(t, p2)).toEqual({ added: 0, updated: 1 });
    expect(t.shopping.length).toBe(1);
    expect(t.shopping[0].memo).toBe('b');
  });
});

describe('폰에서 복사한 글', () => {
  it('굽은 따옴표·앞뒤 글이 붙어도 읽는다', () => {
    const p = parsePack('여기요\n```\n{\u201Cshopping\u201D:[{\u201Cname\u201D:\u201C시리얼\u201D}]}\n```');
    expect(p?.shopping?.[0].name).toBe('시리얼');
  });
});
