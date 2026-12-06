import type { FormEvent } from 'react';
import { CATS } from '../../../constants';
import { LocationField } from '../../../components/LocationField';
import { dateOf, fmtD } from '../../../lib/date';
import { nn } from '../../../lib/geo';
import { uid } from '../../../lib/id';
import { useTrips } from '../../../store/tripStore';
import { useUi, type Draft } from '../../../store/uiStore';
import type { PlaceCat, Trip } from '../../../types';

type PlaceDraft = Extract<Draft, { kind: 'place' }>;

export function PlaceForm({ draft: d, trip: t }: { draft: PlaceDraft; trip: Trip }) {
  const patch = useUi((s) => s.patchDraft);
  const close = useUi((s) => s.closeSheet);
  const p = d.data;

  function submit(e: FormEvent) {
    e.preventDefault();
    const name = (p.name || '').trim();
    if (!name) return;
    const item = {
      id: d.id || uid(),
      name,
      cat: (p.cat || 'sight') as PlaceCat,
      time: p.time || '',
      memo: (p.memo || '').trim(),
      lat: nn(p.lat),
      lng: nn(p.lng),
      ...(p.ref ? { ref: p.ref } : {}),
      ...(p.cash ? { cash: true } : {}),
      ...(p.rating ? { rating: p.rating, ratingN: p.ratingN || 0 } : {}),
    };
    const day = Math.min(d.day, t.days.length - 1);
    useTrips.getState().update(t.id, (x) => {
      if (d.id && d.from !== undefined) {
        const its = x.days[d.from]?.items || [];
        const i = its.findIndex((q) => q.id === d.id);
        if (i >= 0 && d.from === day) {
          its[i] = item;
          return;
        }
        if (i >= 0) its.splice(i, 1);
      }
      x.days[day].items.push(item);
    });
    close();
  }

  function del() {
    if (!d.id || d.from === undefined) return;
    const from = d.from;
    const id = d.id;
    close();
    useTrips.getState().update(
      t.id,
      (x) => {
        const its = x.days[from].items;
        its.splice(
          its.findIndex((q) => q.id === id),
          1,
        );
      },
      '장소를 지웠어요',
    );
  }

  return (
    <form className="form" onSubmit={submit}>
      <h3>{d.id ? '장소 수정' : '장소 추가'}</h3>
      <label>
        장소 이름
        <input value={p.name || ''} onChange={(e) => patch({ name: e.target.value })} required placeholder="센소지" />
      </label>
      <div className="row2">
        <label>
          분류
          <select value={p.cat || 'sight'} onChange={(e) => patch({ cat: e.target.value })}>
            {Object.entries(CATS).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label>
          시간
          <input type="time" value={p.time || ''} onChange={(e) => patch({ time: e.target.value })} />
        </label>
      </div>
      <label>
        일차
        <select value={d.day} onChange={(e) => patch({}, { day: +e.target.value })}>
          {t.days.map((_, i) => (
            <option key={i} value={i}>
              {i + 1}일차 {fmtD(dateOf(t, i))}
            </option>
          ))}
        </select>
      </label>
      <label className="chk">
        <input type="checkbox" checked={!!p.cash} onChange={(e) => patch({ cash: e.target.checked })} /> 현금이 필요한 곳
      </label>
      <LocationField lat={p.lat} lng={p.lng} name={p.name} city={t.city} />
      <label>
        메모
        <textarea value={p.memo || ''} onChange={(e) => patch({ memo: e.target.value })} placeholder="오픈 9시, 줄 서기 전에 도착" />
      </label>
      <div className="actions">
        {d.id && (
          <button type="button" className="danger" onClick={del}>
            삭제
          </button>
        )}
        <button type="button" className="ghost" onClick={close}>
          취소
        </button>
        <button className="pri">저장</button>
      </div>
    </form>
  );
}
