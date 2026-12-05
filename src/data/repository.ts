import type { Trip } from '../types';
import type { LatLng } from '../types';

/**
 * 데이터 저장소. 1단계는 IndexedDB 구현체를 쓰고,
 * 나중에 Supabase나 Firebase 구현체를 같은 인터페이스로 만들어 바꿔 끼운다.
 */
export interface TripRepository {
  list(): Promise<Trip[]>;
  get(id: string): Promise<Trip | undefined>;
  /** 그대로 저장한다 (updated는 호출하는 쪽이 갱신) */
  put(trip: Trip): Promise<void>;
  remove(id: string): Promise<void>;
  /** 처음 실행 때 가져온 nol_trips.json의 여행 id 기록 */
  getImportedIds(): Promise<string[]>;
  addImportedIds(ids: string[]): Promise<void>;
}

/** 위치 검색 결과 캐시 (검색어 → 좌표, 못 찾으면 null) */
export interface GeoCache {
  get(query: string): Promise<LatLng | null | undefined>;
  set(query: string, value: LatLng | null): Promise<void>;
}
