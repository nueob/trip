// 구글 장소 검색 (Maps JavaScript API의 Place.searchByText = Places API (New)).
// 한국어 이름으로도 잘 찾힌다. 키가 없거나 막히면(로컬 개발 등) null을 돌려 Nominatim으로 넘긴다.
import type { GeoHit } from './geocode';

const KEY = (import.meta.env.VITE_GMAPS_KEY as string | undefined) || '';

type PlacesLib = {
  Place: {
    searchByText(req: {
      textQuery: string;
      fields: string[];
      language?: string;
      maxResultCount?: number;
      locationBias?: { center: { lat: number; lng: number }; radius: number };
    }): Promise<{
      places: {
        displayName?: string | null;
        formattedAddress?: string | null;
        location?: { lat(): number; lng(): number } | null;
        rating?: number | null;
        userRatingCount?: number | null;
      }[];
    }>;
  };
};

let lib: Promise<PlacesLib | null> | null = null;

/** 구글 공식 동적 로더(부트스트랩)를 줄여 쓴 것. 처음 검색할 때만 스크립트를 불러온다 */
function loadPlaces(): Promise<PlacesLib | null> {
  if (!KEY || typeof window === 'undefined') return Promise.resolve(null);
  if (lib) return lib;
  lib = new Promise<PlacesLib | null>((resolve) => {
    const w = window as unknown as { google?: { maps?: { importLibrary?: (n: string) => Promise<unknown> } }; __gmInit?: () => void; gm_authFailure?: () => void };
    const done = () => {
      const imp = w.google?.maps?.importLibrary;
      if (!imp) return resolve(null);
      imp('places').then((m) => resolve(m as PlacesLib), () => resolve(null));
    };
    if (w.google?.maps?.importLibrary) return done();
    w.__gmInit = done;
    // 키 제한에 걸리면 구글이 이 함수를 부른다 → 다음부터 구글 검색을 건너뛴다
    w.gm_authFailure = () => {
      lib = Promise.resolve(null);
    };
    const s = document.createElement('script');
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(KEY)}&loading=async&language=ko&region=KR&v=weekly&callback=__gmInit`;
    s.async = true;
    s.onerror = () => resolve(null);
    document.head.appendChild(s);
    setTimeout(() => resolve(null), 10000);
  });
  return lib;
}

export const hasGoogle = () => !!KEY;

/** 구글로 후보 최대 5개. 실패하면 null (호출 쪽에서 Nominatim으로) */
export async function googleSearch(q: string, city?: string): Promise<GeoHit[] | null> {
  const L = await loadPlaces();
  if (!L) return null;
  const run = async (textQuery: string) => {
    const { places } = await L.Place.searchByText({
      textQuery,
      fields: ['displayName', 'formattedAddress', 'location', 'rating', 'userRatingCount'],
      language: 'ko',
      maxResultCount: 5,
    });
    return places
      .filter((p) => p.location)
      .map((p) => ({
        lat: p.location!.lat(),
        lng: p.location!.lng(),
        name: p.displayName || textQuery,
        addr: p.formattedAddress || '',
        ...(p.rating ? { rating: p.rating, ratingN: p.userRatingCount || 0 } : {}),
      }));
  };
  try {
    const c = (city || '').split(/[,·/&]/)[0].trim();
    // 도시 이름을 붙여 같은 이름의 다른 나라 장소를 피하고, 없으면 이름만으로
    let hits = c && !q.includes(c) ? await run(`${c} ${q}`) : [];
    if (!hits.length) hits = await run(q);
    return hits;
  } catch {
    return null;
  }
}

/** 이름(+위치 근처)으로 구글 별점을 찾는다. 위치가 있으면 1km 안의 결과만 믿는다 */
export async function googleRating(name: string, ll?: { lat: number; lng: number } | null): Promise<{ rating: number; ratingN: number } | null> {
  const L = await loadPlaces();
  if (!L || !name.trim()) return null;
  try {
    const { places } = await L.Place.searchByText({
      textQuery: name,
      fields: ['location', 'rating', 'userRatingCount'],
      language: 'ko',
      maxResultCount: 1,
      ...(ll ? { locationBias: { center: ll, radius: 800 } } : {}),
    });
    const p = places[0];
    if (!p || !p.rating) return null;
    if (ll && p.location) {
      const dy = (p.location.lat() - ll.lat) * 111;
      const dx = (p.location.lng() - ll.lng) * 111 * Math.cos((ll.lat * Math.PI) / 180);
      if (Math.hypot(dx, dy) > 1) return null;
    }
    return { rating: p.rating, ratingN: p.userRatingCount || 0 };
  } catch {
    return null;
  }
}
