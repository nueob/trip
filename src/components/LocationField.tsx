import { useEffect, useState } from 'react';
import { geoCache } from '../data';
import { geocode, geoErrMsg } from '../lib/geocode';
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
  const [msg, setMsg] = useState('구글맵에서 장소 링크(긴 주소)를 복사해 붙여넣어도 돼요.');
  const [busy, setBusy] = useState(false);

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
    const nm = (name || '').trim();
    if (!nm) {
      setMsg('먼저 이름을 넣어 주세요.');
      return;
    }
    setBusy(true);
    setMsg('위치를 찾는 중…');
    try {
      // 숙소는 주소가 있으면 주소로 먼저 찾는다
      const r = (addr && (await geocode(addr, '', geoCache))) || (await geocode(nm, city, geoCache));
      if (r) {
        patch(r);
        setText(llStr(r));
        setMsg('찾았어요. 지도에서 위치가 맞는지 확인해 주세요.');
      } else {
        setMsg('찾지 못했어요. 구글맵 링크를 붙이거나 지도에서 찍어 주세요.');
      }
    } catch (e) {
      setMsg(geoErrMsg(e));
    }
    setBusy(false);
  }

  return (
    <>
      <label>
        {label}
        <input name={'ll' + suffix} value={text} onChange={(e) => onText(e.target.value)} placeholder="35.7148, 139.7967 또는 구글맵 링크" autoComplete="off" />
      </label>
      <div className="btns">
        <button type="button" className="ghost" onClick={search} disabled={busy}>
          {busy ? '찾는 중…' : '이름으로 찾기'}
        </button>
        <button type="button" className="ghost" onClick={() => startPick(suffix)}>
          지도에서 찍기
        </button>
      </div>
      <p className="hint" aria-live="polite">
        {msg}
      </p>
    </>
  );
}
