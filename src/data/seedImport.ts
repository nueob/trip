import type { Trip } from '../types';
import type { TripRepository } from './repository';
import { norm } from './normalize';

/**
 * nol_trips.json의 여행을 한 번만 가져온다.
 * 이미 가져온 id(지운 여행 포함)와 지금 저장소에 있는 id는 건너뛰고, 받은 id는 모두 기록한다.
 * 가져온 여행 목록을 돌려준다.
 */
export async function seedImport(
  repo: TripRepository,
  existingIds: Set<string>,
  load: () => Promise<unknown> = defaultLoad,
): Promise<Trip[]> {
  let list: unknown;
  try {
    list = await load();
  } catch {
    return [];
  }
  if (!Array.isArray(list)) return [];
  const seen = new Set(await repo.getImportedIds());
  const added: Trip[] = [];
  const ids: string[] = [];
  for (const raw of list) {
    const id = raw && typeof raw === 'object' ? String((raw as { id?: unknown }).id ?? '') : '';
    if (!id) continue;
    ids.push(id);
    if (seen.has(id) || existingIds.has(id)) continue;
    const t = norm(raw);
    await repo.put(t);
    added.push(t);
  }
  if (ids.length) await repo.addImportedIds(ids);
  return added;
}

async function defaultLoad() {
  const r = await fetch(import.meta.env.BASE_URL + 'nol_trips.json');
  if (!r.ok) throw new Error('nol_trips.json ' + r.status);
  return r.json();
}
