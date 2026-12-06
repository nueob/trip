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

type Box = [number, number, number, number]; // [서, 북, 동, 남]

async function fetchOne(q: string, box?: Box): Promise<LatLng | null> {
  let url = `${ENDPOINT}?format=jsonv2&limit=1&accept-language=ko&q=${encodeURIComponent(q)}`;
  if (box) url += `&bounded=1&viewbox=${box.join(',')}`;
  const r = await fetch(url, { headers: { Accept: 'application/json' } });
  if (r.status === 429) throw new GeoError('rate_limited');
  if (!r.ok) throw new GeoError('http');
  const j = (await r.json()) as { lat: string; lon: string; boundingbox?: string[] }[];
  const h = j[0];
  if (!h) return null;
  const lat = +h.lat;
  const lng = +h.lon;
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
}

/** 도시 이름 → 그 둘레 상자. 도시가 여러 개면(파리, 로마) 모두 감싸고, 작은 결과는 0.5° 넓힌다 */
async function cityBox(city: string, cache?: GeoCache): Promise<Box | null> {
  const names = city
    .split(/[,·/&]|\s및\s/)
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, 4);
  const pts: LatLng[] = [];
  for (const n of names) {
    const p = await cachedQuery('@city ' + n, () => fetchOne(n), cache);
    if (p) pts.push(p);
  }
  if (!pts.length) return null;
  const pad = 0.6;
  return [
    Math.min(...pts.map((p) => p.lng)) - pad,
    Math.max(...pts.map((p) => p.lat)) + pad,
    Math.max(...pts.map((p) => p.lng)) + pad,
    Math.min(...pts.map((p) => p.lat)) - pad,
  ];
}

/** 검색어 후보: 원래 이름, 띄어쓰기 없앤 것, 지점명('○○ 점') 뗀 것 */
export function nameVariants(name: string): string[] {
  const n = name.trim().replace(/\s+/g, ' ');
  const noBranch = n.replace(/\s*\S+\s*점$/, '').replace(/\s*\([^)]*\)\s*$/, '').trim();
  const out = [n, n.replace(/\s/g, ''), noBranch, noBranch.replace(/\s/g, '')];
  return [...new Set(out.filter((x) => x.length >= 2))];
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

async function cachedQuery(key: string, run: () => Promise<LatLng | null>, cache?: GeoCache): Promise<LatLng | null> {
  const k = key.trim().toLowerCase();
  if (cache) {
    const hit = await cache.get(k).catch(() => undefined);
    if (hit !== undefined) return hit;
  }
  const v = await enqueue(run);
  if (cache) await cache.set(k, v).catch(() => undefined);
  return v;
}

/**
 * 이름 검색. 여행 도시 둘레 안에서 먼저 찾고(같은 이름의 다른 곳을 피하려고), 없으면 전체에서 찾는다.
 * 이름은 띄어쓰기·지점명을 바꿔 가며 몇 번 시도한다.
 */
export async function geocode(name: string, city?: string, cache?: GeoCache): Promise<LatLng | null> {
  const vs = nameVariants(name);
  if (!vs.length) return null;
  const box = city && city.trim() ? await cityBox(city, cache) : null;
  for (const v of vs) {
    if (box) {
      const hit = await cachedQuery(`${v} @box ${box.map((x) => x.toFixed(1)).join(',')}`, () => fetchOne(v, box), cache);
      if (hit) return hit;
    }
  }
  for (const v of vs) {
    const hit = await cachedQuery(v, () => fetchOne(v), cache);
    if (hit) return hit;
  }
  return null;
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

export interface GeoHit extends LatLng {
  name: string;
  addr: string;
  rating?: number;
  ratingN?: number;
}

async function fetchList(q: string, box?: Box): Promise<GeoHit[]> {
  let url = `${ENDPOINT}?format=jsonv2&limit=5&accept-language=ko&q=${encodeURIComponent(q)}`;
  if (box) url += `&bounded=1&viewbox=${box.join(',')}`;
  const r = await fetch(url, { headers: { Accept: 'application/json' } });
  if (r.status === 429) throw new GeoError('rate_limited');
  if (!r.ok) throw new GeoError('http');
  const j = (await r.json()) as { lat: string; lon: string; name?: string; display_name?: string }[];
  return j
    .map((h) => {
      const parts = (h.display_name || '').split(',').map((x) => x.trim());
      return { lat: +h.lat, lng: +h.lon, name: h.name || parts[0] || q, addr: parts.slice(1, 4).join(', ') };
    })
    .filter((h) => Number.isFinite(h.lat) && Number.isFinite(h.lng));
}

/**
 * 고를 수 있게 후보 여러 개(최대 5)를 돌려준다. 도시 둘레 안 → 전체 순서, 이름 변형도 시도.
 * 버튼을 눌렀을 때만 부른다 (Nominatim 규칙: 자동완성 금지).
 */
export async function searchPlaces(name: string, city?: string, cache?: GeoCache): Promise<GeoHit[]> {
  const vs = nameVariants(name).slice(0, 2);
  if (!vs.length) return [];
  const box = city && city.trim() ? await cityBox(city, cache) : null;
  const seen = new Set<string>();
  const out: GeoHit[] = [];
  const add = (hs: GeoHit[]) => {
    for (const h of hs) {
      const k = h.lat.toFixed(4) + ',' + h.lng.toFixed(4);
      if (!seen.has(k)) {
        seen.add(k);
        out.push(h);
      }
    }
  };
  for (const v of vs) {
    if (box) add(await enqueue(() => fetchList(v, box)));
    if (out.length >= 3) return out.slice(0, 5);
  }
  if (!out.length) for (const v of vs) {
    add(await enqueue(() => fetchList(v)));
    if (out.length) break;
  }
  return out.slice(0, 5);
}
