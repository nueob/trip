import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { LatLng, Trip } from '../types';
import type { GeoCache, TripRepository } from './repository';
import { norm } from './normalize';

interface PlannerDB extends DBSchema {
  trips: { key: string; value: Trip };
  meta: { key: string; value: unknown };
  geocache: { key: string; value: { v: LatLng | null; at: number } };
}

const DB_NAME = 'trip-planner';

let dbp: Promise<IDBPDatabase<PlannerDB>> | null = null;
function db() {
  if (!dbp) {
    dbp = openDB<PlannerDB>(DB_NAME, 1, {
      upgrade(d) {
        d.createObjectStore('trips', { keyPath: 'id' });
        d.createObjectStore('meta');
        d.createObjectStore('geocache');
      },
    });
  }
  return dbp;
}

export class IndexedDbRepository implements TripRepository {
  async list() {
    return (await (await db()).getAll('trips')).map(norm);
  }
  async get(id: string) {
    const t = await (await db()).get('trips', id);
    return t ? norm(t) : undefined;
  }
  async put(trip: Trip) {
    // structuredClone으로 React 상태와 분리된 사본을 저장
    await (await db()).put('trips', structuredClone(trip));
  }
  async remove(id: string) {
    await (await db()).delete('trips', id);
  }
  async getImportedIds() {
    const v = await (await db()).get('meta', 'importedIds');
    return Array.isArray(v) ? (v as string[]) : [];
  }
  async addImportedIds(ids: string[]) {
    const d = await db();
    const tx = d.transaction('meta', 'readwrite');
    const prev = (await tx.store.get('importedIds')) as string[] | undefined;
    await tx.store.put([...new Set([...(prev || []), ...ids])], 'importedIds');
    await tx.done;
  }
}

export class IndexedDbGeoCache implements GeoCache {
  async get(q: string) {
    const r = await (await db()).get('geocache', q);
    return r ? r.v : undefined;
  }
  async set(q: string, v: LatLng | null) {
    await (await db()).put('geocache', { v, at: Date.now() }, q);
  }
}
