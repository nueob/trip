import type { Place, PlaceCat, Stay, Ticket, Trip } from '../types';
import { diffDays } from './date';
import { uid } from './id';

type Entry = { ref: string; date: string; time: string; name: string; cat: PlaceCat; lat: number | null; lng: number | null; memo: string; at?: 'start' | 'end' };

/** 예약 하나가 일정에 만들 장소들 */
export function planEntries(b: Stay | Ticket, kind: 'stay' | 'ticket'): Entry[] {
  if (!b.inPlan) return [];
  if (kind === 'stay') {
    const s = b as Stay;
    const base = { cat: 'stay' as const, lat: s.lat, lng: s.lng, time: '', memo: s.conf ? `예약번호 ${s.conf}` : '' };
    return [
      { ...base, ref: s.id, date: s.checkin, name: `체크인 · ${s.name}`, at: 'end' as const },
      { ...base, ref: s.id + ':out', date: s.checkout, name: `체크아웃 · ${s.name}`, at: 'start' as const },
    ].filter((e) => e.date);
  }
  const k = b as Ticket;
  if (!k.date) return [];
  const memo = [k.seat, k.code && `예약번호 ${k.code}`, k.memo].filter(Boolean).join(' · ');
  if (k.kind === 'train') {
    const nm = k.title ? ` · ${k.title}` : '';
    return [
      { ref: k.id, date: k.date, time: k.time, name: `${k.from || '출발역'} 출발${nm}`, cat: 'move', lat: k.lat, lng: k.lng, memo },
      { ref: k.id + ':to', date: k.date, time: k.endTime, name: `${k.to || '도착역'} 도착${nm}`, cat: 'move', lat: k.lat2, lng: k.lng2, memo: '' },
    ];
  }
  const people = k.people > 1 ? `${k.people}명` : '';
  return [
    {
      ref: k.id,
      date: k.date,
      time: k.time,
      name: k.title || (k.kind === 'restaurant' ? '식당 예약' : '입장권'),
      cat: k.kind === 'restaurant' ? 'food' : 'sight',
      lat: k.lat,
      lng: k.lng,
      memo: [k.kind === 'restaurant' ? `예약${people ? ' ' + people : ''}` : people, memo].filter(Boolean).join(' · '),
    },
  ];
}

const isMine = (id: string) => (p: Place) => !!p.ref && (p.ref === id || p.ref.startsWith(id + ':'));

/** 예약에서 만든 장소를 일정에서 모두 뺀다 (예약 삭제·다시 넣기 전) */
export function unplan(t: Trip, id: string): Map<string, Place> {
  const old = new Map<string, Place>();
  for (const d of t.days) {
    d.items = d.items.filter((p) => {
      if (!isMine(id)(p)) return true;
      old.set(p.ref!, p);
      return false;
    });
  }
  return old;
}

/** 시간 순서 자리에 끼워 넣는다: 시간이 더 늦은 첫 장소 앞, 없으면 맨 뒤 */
function insertAt(items: Place[], p: Place, at?: 'start' | 'end') {
  if (at === 'start') return items.unshift(p);
  if (p.time) {
    const j = items.findIndex((q) => q.time && q.time > p.time);
    if (j >= 0) return items.splice(j, 0, p);
  }
  items.push(p);
}

/**
 * 예약을 일정에 맞춘다. 날짜에 해당하는 일차에 시간 순서대로 넣고, 예약이 바뀌면 다시 맞춘다.
 * 사용자가 그 장소에 적은 메모와 장소 id는 지킨다. trip을 직접 바꾼다.
 */
export function syncPlan(t: Trip, b: Stay | Ticket, kind: 'stay' | 'ticket'): number {
  const old = unplan(t, b.id);
  let n = 0;
  for (const e of planEntries(b, kind)) {
    const i = t.start ? diffDays(t.start, e.date) : null;
    if (i === null || i < 0 || i >= t.days.length) continue;
    const prev = old.get(e.ref);
    const p: Place = {
      id: prev?.id || uid(),
      name: e.name,
      cat: e.cat,
      time: e.time,
      memo: prev && prev.memo && prev.memo !== e.memo ? prev.memo : e.memo,
      lat: e.lat,
      lng: e.lng,
      ref: e.ref,
    };
    insertAt(t.days[i].items, p, e.at);
    n++;
  }
  return n;
}
