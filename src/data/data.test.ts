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
