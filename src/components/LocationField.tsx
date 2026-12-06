import { useEffect, useState } from 'react';
import { geoCache } from '../data';
import { geocode, geoErrMsg, searchPlaces, type GeoHit } from '../lib/geocode';
import { googleSearch, hasGoogle } from '../lib/gplaces';
import { hasLL, llStr, parseLL } from '../lib/geo';
import { useUi } from '../store/uiStore';

/**
 * 위치 넣는 방법 세 가지: 좌표·구글맵 링크 붙여넣기 / 지도에서 찍기 / 이름으로 찾기(Nominatim).
 * 값은 시트의 draft(lat, lng)에 바로 들어간다.
 */
export function LocationField({
  lat,
  lng,
  name,
  addr,
  city,
  suffix = '',
  label = '위치',
}: {
  lat?: number | null;
  lng?: number | null;
  name?: string;
  addr?: string;
  city: string;
  /** '2'면 lat2/lng2에 넣는다 (기차 도착역) */
  suffix?: '' | '2';
  label?: string;
}) {
  const patchRaw = useUi((s) => s.patchDraft);
  const patch = (ll: { lat: number | null; lng: number | null }) => patchRaw({ ['lat' + suffix]: ll.lat, ['lng' + suffix]: ll.lng });
  const startPick = useUi((s) => s.startPick);
  const [text, setText] = useState(() => llStr({ lat, lng }));
  const [msg, setMsg] = useState("'찾기'를 누르면 이름으로 찾아 줘요. '지도에서 찍기'나 구글맵 링크도 돼요.");
  const [busy, setBusy] = useState(false);
  const [hits, setHits] = useState<GeoHit[]>([]);
  // 한국어 이름은 유명한 곳만 찾히는 경우가 많아, 영어·현지어 검색어를 따로 넣을 수 있게
  const [q, setQ] = useState('');

  // 지도 찍기·이름 검색으로 좌표가 바뀌면 입력칸도 맞춘다
  useEffect(() => {
    const cur = parseLL(text);
    const p = { lat, lng };
    if (hasLL(p) ? !cur || Math.abs(cur.lat - p.lat) > 1e-6 || Math.abs(cur.lng - p.lng) > 1e-6 : !!cur) setText(llStr(p));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lng]);

  function onText(v: string) {
    setText(v);
    const ll = parseLL(v);
    if (ll) {
      patch(ll);
      setMsg('좌표를 읽었어요.');
    } else if (!v.trim()) {
      patch({ lat: null, lng: null });
      setMsg('위치를 비우면 지도에 안 보여요.');
    } else {
      setMsg(/goo\.gl|maps\.app/.test(v) ? '짧은 링크는 읽을 수 없어요. 브라우저에서 열어 긴 주소를 복사해 주세요.' : '좌표나 구글맵 링크 형식이 아니에요.');
    }
  }

  async function search() {
    const nm = (q || name || '').trim();
    if (!nm && !addr) {
      setMsg('먼저 이름을 넣어 주세요.');
      return;
    }
    setBusy(true);
    setHits([]);
    setMsg('위치를 찾는 중…');
    try {
      // 구글 장소 검색 먼저(한국어 이름도 잘 찾힘). 안 되면 OpenStreetMap(Nominatim)
      const g = await googleSearch(nm || addr || '', nm ? city : '');
      let all: GeoHit[];
      if (g && g.length) {
        all = g;
      } else {
        // 주소가 있으면 주소로 정확히 찾고, 이름으로는 후보를 여러 개 보여 준다
        const byAddr = addr ? await geocode(addr, '', geoCache) : null;
        const list = nm ? await searchPlaces(nm, city, geoCache) : [];
        all = byAddr ? [{ ...byAddr, name: '입력한 주소', addr: addr || '' }, ...list] : list;
      }
      if (all.length === 1) {
        pick(all[0]);
      } else if (all.length) {
        setHits(all);
        setMsg('맞는 곳을 골라 주세요.');
      } else {
        setMsg('찾지 못했어요. 한국어 이름은 유명한 곳만 찾히는 경우가 많아요. 검색어 칸에 영어나 현지어 이름(예: Universal Studios Japan)을 넣어 보거나, 지도에서 찍어 주세요.');
      }
    } catch (e) {
      setMsg(geoErrMsg(e));
    }
    setBusy(false);
  }

  function pick(h: GeoHit) {
    const ll = { lat: +h.lat.toFixed(6), lng: +h.lng.toFixed(6) };
    patch(ll);
    if (!suffix && h.rating) patchRaw({ rating: h.rating, ratingN: h.ratingN || 0 });
    setText(llStr(ll));
    setHits([]);
    setMsg(`${h.name}${h.addr ? ' (' + h.addr + ')' : ''} 위치로 넣었어요. 지도에서 맞는지 확인해 주세요.`);
  }

  return (
    <>
      <label>
        {label}
        <input name={'ll' + suffix} value={text} onChange={(e) => onText(e.target.value)} placeholder="자동으로 채워져요 (구글맵 링크 붙여도 OK)" autoComplete="off" />
      </label>
      <div className="btns geosearch">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              void search();
            }
          }}
          placeholder={name ? `검색어 (비우면 '${name.slice(0, 14)}')` : hasGoogle() ? '검색어 (한국어 이름도 돼요)' : '검색어 (영어·현지어도 돼요)'}
          aria-label="위치 검색어"
          autoComplete="off"
        />
        <button type="button" className="ghost" onClick={search} disabled={busy}>
          {busy ? '찾는 중…' : '찾기'}
        </button>
        <button type="button" className="ghost" onClick={() => startPick(suffix)}>
          지도에서 찍기
        </button>
      </div>
      {hits.length > 0 && (
        <ul className="geohits" aria-label="찾은 장소">
          {hits.map((h, i) => (
            <li key={i}>
              <button type="button" onClick={() => pick(h)}>
                <b>
                  {h.name}
                  {h.rating ? <span className="rate"> ★ {h.rating.toFixed(1)}</span> : null}
                </b>
                {h.addr && <small>{h.addr}</small>}
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="hint" aria-live="polite">
        {msg}
      </p>
    </>
  );
}
