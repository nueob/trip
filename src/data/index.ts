import { IndexedDbGeoCache, IndexedDbRepository } from './indexedDbRepository';
import type { GeoCache, TripRepository } from './repository';

// 저장소를 바꿀 때는 이 두 줄만 바꾸면 된다 (예: new SupabaseRepository(client)).
export const repo: TripRepository = new IndexedDbRepository();
export const geoCache: GeoCache = new IndexedDbGeoCache();
