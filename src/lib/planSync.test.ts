import { describe, expect, it } from 'vitest';
import { norm } from '../data/normalize';
import { syncPlan, unplan } from './planSync';

const trip = () =>
  norm({
    id: 't',
    start: '2026-05-01',
    end: '2026-05-03',
    days: [{ items: [{ name: '아침', time: '09:00' }, { name: '점심', time: '12:00' }, { name: '시간 없음' }] }, { items: [] }, { items: [] }],
  });

describe('예약 → 일정 자동 넣기', () => {
  it('시간 순서 자리에 넣고, 다시 저장하면 옮긴다', () => {
    const t = trip();
    const k = norm({ id: 'x', tickets: [{ id: 'u', kind: 'attraction', title: 'USJ', date: '2026-05-01', time: '10:30', people: 2, lat: 34.66, lng: 135.43 }] }).tickets[0];
    expect(syncPlan(t, k, 'ticket')).toBe(1);
    expect(t.days[0].items.map((p) => p.name)).toEqual(['아침', 'USJ', '점심', '시간 없음']);
    expect(t.days[0].items[1]).toMatchObject({ cat: 'sight', ref: 'u', lat: 34.66, memo: '2명' });
    // 메모를 고친 뒤 날짜를 바꾸면 메모는 지키고 다른 날로 옮긴다
    t.days[0].items[1].memo = '연간 패스';
    const id = t.days[0].items[1].id;
    syncPlan(t, { ...k, date: '2026-05-02', time: '' }, 'ticket');
    expect(t.days[0].items.map((p) => p.name)).toEqual(['아침', '점심', '시간 없음']);
    expect(t.days[1].items[0]).toMatchObject({ id, name: 'USJ', memo: '연간 패스' });
    // 일정에 넣기를 끄면 빠진다
    syncPlan(t, { ...k, inPlan: false }, 'ticket');
    expect(t.days.flatMap((d) => d.items).some((p) => p.ref === 'u')).toBe(false);
  });
  it('기차는 출발·도착 두 곳, 여행 날짜 밖이면 안 넣는다', () => {
    const t = trip();
    const k = norm({ id: 'x', tickets: [{ id: 'r', kind: 'train', from: '신오사카', to: '도쿄', title: '노조미', date: '2026-05-03', time: '09:12', endTime: '11:45', lat: 34.73, lng: 135.5, lat2: 35.68, lng2: 139.76 }] }).tickets[0];
    syncPlan(t, k, 'ticket');
    expect(t.days[2].items.map((p) => [p.name, p.time, p.lat])).toEqual([
      ['신오사카 출발 · 노조미', '09:12', 34.73],
      ['도쿄 도착 · 노조미', '11:45', 35.68],
    ]);
    expect(syncPlan(t, { ...k, date: '2026-06-01' }, 'ticket')).toBe(0);
    expect(t.days[2].items).toHaveLength(0);
  });
  it('숙소는 체크인 날 끝, 체크아웃 날 처음', () => {
    const t = trip();
    const s = norm({ id: 'x', stays: [{ id: 's', name: '한큐', checkin: '2026-05-01', checkout: '2026-05-03', lat: 1, lng: 2 }] }).stays[0];
    syncPlan(t, s, 'stay');
    expect(t.days[0].items.at(-1)?.name).toBe('체크인 · 한큐');
    expect(t.days[2].items[0]?.name).toBe('체크아웃 · 한큐');
    unplan(t, 's');
    expect(t.days.flatMap((d) => d.items).some((p) => p.ref)).toBe(false);
  });
});
