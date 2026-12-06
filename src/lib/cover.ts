import type { Trip } from '../types';

/** 도시 기본 대표 사진 (위키미디어 공용, public/covers/CREDITS.md 참고) */
export const COVERS: { key: string; words: string[]; credit: string }[] = [
  { key: 'tokyo', words: ['도쿄', '동경', 'tokyo'], credit: 'Tokyo Tower, Minato City · David Kernan · CC BY 4.0' },
  { key: 'osaka', words: ['오사카', 'osaka'], credit: 'Osaka Castle · 663highland · CC BY 2.5' },
  { key: 'paris', words: ['파리', 'paris'], credit: 'Tour Eiffel · Benh LIEU SONG · Public domain' },
  { key: 'sydney', words: ['시드니', 'sydney'], credit: 'Sydney Opera House · Diliff · CC BY-SA 3.0' },
  { key: 'jeju', words: ['제주', 'jeju'], credit: 'Seongsan, Jeju Island · Bernard Gagnon · CC0' },
  { key: 'singapore', words: ['싱가포르', '싱가폴', 'singapore'], credit: 'Marina Bay Sands · Basile Morin · CC BY-SA 4.0' },
  { key: 'gangneung', words: ['강릉', '속초', 'gangneung'], credit: 'Gyeongpodae Pavilion · Scroozle · CC BY-SA 3.0' },
];

/** 올린 사진 → 도시 기본 사진 → 없음(null). 여러 도시면 먼저 나온 도시 기준 */
export function coverOf(t: Pick<Trip, 'cover' | 'city' | 'title'>): string | null {
  if (t.cover) return t.cover;
  const s = `${t.city} ${t.title}`.toLowerCase();
  let best: { at: number; key: string } | null = null;
  for (const c of COVERS)
    for (const w of c.words) {
      const at = s.indexOf(w);
      if (at >= 0 && (!best || at < best.at)) best = { at, key: c.key };
    }
  return best ? `${import.meta.env.BASE_URL}covers/${best.key}.jpg` : null;
}

/** 사진 파일을 가운데 정사각형으로 잘라 size px JPEG data URL로 줄인다 */
export async function shrinkPhoto(file: File, size = 480): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('사진 파일만 올릴 수 있어요');
  const bm = await createImageBitmap(file);
  const s = Math.min(bm.width, bm.height);
  const c = document.createElement('canvas');
  c.width = c.height = Math.min(size, s);
  const g = c.getContext('2d');
  if (!g) throw new Error('사진을 읽지 못했어요');
  g.drawImage(bm, (bm.width - s) / 2, (bm.height - s) / 2, s, s, 0, 0, c.width, c.height);
  bm.close();
  return c.toDataURL('image/jpeg', 0.82);
}

/** 사진을 자르지 않고 긴 변 max px 이하 JPEG data URL로 줄인다 (쇼핑 사진용) */
export async function fitPhoto(file: Blob, max = 900): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('사진 파일만 올릴 수 있어요');
  const bm = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bm.width, bm.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bm.width * k);
  c.height = Math.round(bm.height * k);
  const g = c.getContext('2d');
  if (!g) throw new Error('사진을 읽지 못했어요');
  g.drawImage(bm, 0, 0, c.width, c.height);
  bm.close();
  return c.toDataURL('image/jpeg', 0.8);
}

/** 인터넷 사진 주소를 받아 앱 안에 저장(data URL)한다. 사이트가 막으면 주소 그대로 둔다 */
export async function keepPhoto(url: string): Promise<string> {
  if (!url.startsWith('https://')) return url;
  try {
    const ctl = new AbortController();
    const tm = setTimeout(() => ctl.abort(), 8000);
    const r = await fetch(url, { mode: 'cors', signal: ctl.signal });
    clearTimeout(tm);
    if (!r.ok) return url;
    return await fitPhoto(await r.blob(), 700);
  } catch {
    return url;
  }
}
