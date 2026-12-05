// Nominatim(OpenStreetMap) 위치 검색.
// 사용 규칙: 초당 1회 이하(1.1초 간격 큐), 자동완성 금지(버튼 눌렀을 때만), 결과 캐시.
// https://operations.osmfoundation.org/policies/nominatim/
import type { LatLng } from '../types';
import type { GeoCache } from '../data/repository';

const ENDPOINT = 'https://nominatim.openstreetmap.org/search';
const GAP_MS = 1100;

let last = 0;
let chain: Promise<unknown> = Promise.resolve();

/** 요청을 1.1초 간격으로 한 줄로 세운다 */
function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(async () => {
    const wait = last + GAP_MS - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    try {
      return await fn();
    } finally {
      last = Date.now();
    }
  });
  chain = run.catch(() => undefined);
  return run;
}

async function fetchOne(q: string): Promise<LatLng | null> {
  const url = `${ENDPOINT}?format=jsonv2&limit=1&accept-language=ko&q=${encodeURIComponent(q)}`;
  const r = await fetch(url, { headers: { Accept: 'application/json' } });
  if (r.status === 429) throw new GeoError('rate_limited');
  if (!r.ok) throw new GeoError('http');
  const j = (await r.json()) as { lat: string; lon: string }[];
  const h = j[0];
  if (!h) return null;
  const lat = +h.lat;
  const lng = +h.lon;
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
}

export class GeoError extends Error {
  constructor(public code: 'rate_limited' | 'http' | 'offline') {
    super(code);
  }
}

export const geoErrMsg = (e: unknown) =>
  e instanceof GeoError && e.code === 'rate_limited'
    ? '요청이 많아요. 잠시 뒤 다시 눌러 주세요.'
    : '위치 검색 서버에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.';

async function cachedQuery(q: string, cache?: GeoCache): Promise<LatLng | null> {
  const key = q.trim().toLowerCase();
  if (cache) {
    const hit = await cache.get(key).catch(() => undefined);
    if (hit !== undefined) return hit;
  }
  const v = await enqueue(() => fetchOne(q));
  if (cache) await cache.set(key, v).catch(() => undefined);
  return v;
}

/** 이름 검색. 여행 도시를 힌트로 붙여 찾고, 없으면 이름만으로 한 번 더 찾는다 */
export async function geocode(name: string, city?: string, cache?: GeoCache): Promise<LatLng | null> {
  const n = name.trim();
  if (!n) return null;
  const c = (city || '').trim();
  if (c && !n.includes(c)) {
    const hit = await cachedQuery(`${n}, ${c}`, cache);
    if (hit) return hit;
  }
  return cachedQuery(n, cache);
}

/** 여러 장소를 차례로 찾는다. onProgress(완료 수, 전체) */
export async function geocodeMany(
  names: string[],
  city: string,
  cache: GeoCache | undefined,
  onProgress?: (done: number, total: number) => void,
  signal?: { cancelled: boolean },
): Promise<(LatLng | null)[]> {
  const out: (LatLng | null)[] = [];
  for (let i = 0; i < names.length; i++) {
    if (signal?.cancelled) break;
    out.push(await geocode(names[i], city, cache));
    onProgress?.(i + 1, names.length);
  }
  return out;
}
