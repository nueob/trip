import { useState } from 'react';
import { googleRating, hasGoogle } from '../../../lib/gplaces';
import { hasLL } from '../../../lib/geo';
import { useTrips } from '../../../store/tripStore';
import { toast } from '../../../store/uiStore';
import type { Trip } from '../../../types';

/** 일정에 든 장소들의 구글 별점을 한 번에 가져온다 (예약에서 자동으로 들어간 역·숙소는 뺀다) */
export function RatingCard({ trip: t }: { trip: Trip }) {
  const [busy, setBusy] = useState('');
  if (!hasGoogle()) return null;
  const todo = t.days.flatMap((d) => d.items).filter((p) => !p.ref && p.name.trim());
  async function run() {
    const found: Record<string, { rating: number; ratingN: number }> = {};
    for (let i = 0; i < todo.length; i++) {
      setBusy(`${i + 1}/${todo.length}`);
      const p = todo[i];
      const r = await googleRating(p.name.replace(/\s*\([^)]*\)\s*/g, ' ').trim() + (t.city ? ' ' + t.city.split(/[-,·/]/)[0] : ''), hasLL(p) ? { lat: p.lat!, lng: p.lng! } : null);
      if (r) found[p.id] = r;
    }
    const n = Object.keys(found).length;
    if (n)
      useTrips.getState().update(t.id, (x) => {
        for (const d of x.days) for (const p of d.items) if (found[p.id]) Object.assign(p, found[p.id]);
      });
    setBusy('');
    toast(n ? `${n}곳의 별점을 가져왔어요` : '별점을 찾지 못했어요');
  }
  return (
    <div className="sum stitched">
      <b>구글 별점</b>
      <p className="hint">일정의 장소마다 구글 지도 별점(★)과 리뷰 수를 찾아서 붙여요. 거리·광장처럼 별점이 없는 곳은 비워 둬요.</p>
      <div className="btns" style={{ marginTop: 10 }}>
        <button className="ghost" onClick={run} disabled={!!busy || !todo.length}>
          {busy ? `찾는 중… ${busy}` : `별점 가져오기 (${todo.length}곳)`}
        </button>
      </div>
    </div>
  );
}
