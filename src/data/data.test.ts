import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { IndexedDbRepository } from './indexedDbRepository';
import { norm } from './normalize';
import { seedImport } from './seedImport';

const nol = JSON.parse(readFileSync(new URL('../../public/nol_trips.json', import.meta.url), 'utf8'));

describe('norm', () => {
  it('날짜에 맞춰 일차를 늘리고, 줄이면 넘친 장소를 마지막 날로 옮긴다', () => {
    const t = norm({ start: '2026-05-01', end: '2026-05-03', days: [{ items: [] }] });
    expect(t.days).toHaveLength(3);
    const u = norm({
      start: '2026-05-01',
      end: '2026-05-02',
      days: [{ items: [{ id: 'a', name: 'a' }] }, { items: [] }, { items: [{ id: 'b', name: 'b' }] }],
    });
    expect(u.days).toHaveLength(2);
    expect(u.days[1].items.map((p) => p.id)).toEqual(['b']);
  });
  it('nol_trips.json을 손실 없이 정리한다', () => {
    for (const raw of nol) {
      const t = norm(raw);
      expect(t.id).toBe(raw.id);
      expect(t.days).toHaveLength(raw.days.length);
      expect(t.flights).toHaveLength(raw.flights.length);
    }
  });
});

describe('첫 실행 가져오기', () => {
  it('한 번만 가져오고, 지운 여행은 다시 생기지 않는다', async () => {
    const repo = new IndexedDbRepository();
    const added = await seedImport(repo, new Set(), async () => nol);
    expect(added).toHaveLength(10);
    expect((await repo.list()).length).toBe(10);

    await repo.remove(nol[0].id);
    const ids = new Set((await repo.list()).map((t) => t.id));
    const again = await seedImport(repo, ids, async () => nol);
    expect(again).toHaveLength(0);
    expect((await repo.list()).length).toBe(9);
    expect(await repo.getImportedIds()).toHaveLength(10);
  });
});

import { shopTotals } from '../lib/shop';
describe('쇼핑 리스트', () => {
  it('norm은 쇼핑 항목을 정리한다', () => {
    const t = norm({ id: 'x', rate: 9, shopping: [{ name: '곤약젤리', price: '300', qty: 0, cur: 'JPY', photos: ['data:image/jpeg;base64,AA', 'http://evil', 1], done: 1 }, null] });
    expect(t.shopping).toHaveLength(2); // 깨진 항목(null)도 빈 항목으로
    expect(t.shopping[0]).toMatchObject({ name: '곤약젤리', price: 300, qty: 1, cur: 'JPY', done: true, photos: ['data:image/jpeg;base64,AA'] });
    expect(norm({ id: 'y' }).shopping).toEqual([]);
  });
  it('합계는 가격×수량을 원화로', () => {
    const t = norm({ id: 'x', rate: 10, shopping: [{ name: 'a', price: 100, qty: 2, cur: 'JPY', done: true }, { name: 'b', price: 5000, cur: 'KRW' }, { name: 'c' }] });
    expect(shopTotals(t)).toEqual({ all: 7000, bought: 2000, left: 5000, n: 3, nDone: 1 });
  });
});
