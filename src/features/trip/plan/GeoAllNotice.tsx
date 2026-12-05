import { useEffect, useRef, useState } from 'react';
import { geoCache } from '../../../data';
import { geocodeMany, geoErrMsg } from '../../../lib/geocode';
import { missingLL } from '../../../lib/plan';
import { useTrips } from '../../../store/tripStore';
import { toast } from '../../../store/uiStore';
import type { Trip } from '../../../types';

/** '위치 없는 장소 N곳 한번에 찾기' — Nominatim 큐(1.1초 간격)로 차례로 찾는다 */
export function GeoAllNotice({ trip: t }: { trip: Trip }) {
  const miss = missingLL(t);
  const [prog, setProg] = useState<{ done: number; total: number } | null>(null);
  const cancel = useRef({ cancelled: false });
  useEffect(() => () => void (cancel.current.cancelled = true), [t.id]);

  if (!miss.length && !prog) return null;

  async function run() {
    const list = missingLL(t).map((p) => ({ id: p.id, name: p.name }));
    cancel.current = { cancelled: false };
    setProg({ done: 0, total: list.length });
    try {
      const r = await geocodeMany(list.map((p) => p.name), t.city, geoCache, (done, total) => setProg({ done, total }), cancel.current);
      const found = new Map<string, { lat: number; lng: number }>();
      list.forEach((p, i) => r[i] && found.set(p.id, r[i]!));
      if (found.size) {
        useTrips.getState().update(t.id, (x) => {
          x.days.forEach((d) =>
            d.items.forEach((p) => {
              const ll = found.get(p.id);
              if (ll && !(Number.isFinite(p.lat) && Number.isFinite(p.lng))) Object.assign(p, ll);
            }),
          );
        });
      }
      toast(found.size ? `${found.size}곳의 위치를 채웠어요 · 지도에서 맞는지 확인해 주세요` : '찾을 수 있는 장소가 없었어요');
    } catch (e) {
      toast(geoErrMsg(e));
    }
    setProg(null);
  }

  return (
    <div className="notice" aria-live="polite">
      {prog ? (
        <>
          <span>
            위치를 찾는 중… {prog.done}/{prog.total}
          </span>
          <button className="ghostbtn" onClick={() => (cancel.current.cancelled = true)}>
            그만 찾기
          </button>
        </>
      ) : (
        <>
          <span>위치가 없는 장소 {miss.length}곳 — 지도에 안 보여요</span>
          <button onClick={run}>위치 없는 장소 {miss.length}곳 한번에 찾기</button>
        </>
      )}
    </div>
  );
}
