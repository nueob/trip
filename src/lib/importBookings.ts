import { normFlight, normStay, normTicket } from '../data/normalize';
import type { Flight, Stay, Ticket, Trip } from '../types';
import { linkExp } from './bookings';
import { uid } from './id';
import { syncPlan } from './planSync';

/** 붙여넣은 예약 묶음: { flights?, stays?, tickets? } (예약 탭과 같은 모양) */
export interface BookingPack {
  flights?: Partial<Flight>[];
  stays?: Partial<Stay>[];
  tickets?: Partial<Ticket>[];
}

const fKey = (f: Flight) => `${f.no.replace(/\s/g, '').toUpperCase()}|${f.dep.slice(0, 10)}`;
const sKey = (s: Stay) => (s.conf ? 'c:' + s.conf : `${s.name}|${s.checkin}`);
const tKey = (k: Ticket) => `${k.kind}|${k.title}|${k.code}|${k.date}|${k.from}|${k.to}`;

export function parsePack(raw: string): BookingPack | null {
  try {
    const j = JSON.parse(raw.trim());
    if (!j || typeof j !== 'object') return null;
    const arr = (v: unknown) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
    const p: BookingPack = { flights: arr(j.flights), stays: arr(j.stays), tickets: arr(j.tickets) };
    return p.flights!.length + p.stays!.length + p.tickets!.length ? p : null;
  } catch {
    return null;
  }
}

/**
 * 예약 묶음을 여행에 합친다. 같은 예약(편명+날짜, 예약번호, 기차 번호+날짜)이 이미 있으면 덮어써서 고치고,
 * 없으면 새로 넣는다. 가계부·일정 자동 넣기도 함께 맞춘다. trip을 직접 바꾼다.
 */
export function mergePack(t: Trip, p: BookingPack): { added: number; updated: number } {
  let added = 0;
  let updated = 0;
  for (const raw of p.flights || []) {
    const f = normFlight({ ...raw, id: undefined });
    const i = t.flights.findIndex((x) => fKey(x) === fKey(f));
    if (i >= 0) {
      f.id = t.flights[i].id;
      t.flights[i] = f;
      updated++;
    } else {
      f.id = uid();
      t.flights.push(f);
      added++;
    }
    linkExp(t, f, 'flight');
  }
  for (const raw of p.stays || []) {
    const s = normStay({ ...raw, id: undefined });
    const i = t.stays.findIndex((x) => sKey(x) === sKey(s));
    if (i >= 0) {
      s.id = t.stays[i].id;
      t.stays[i] = s;
      updated++;
    } else {
      s.id = uid();
      t.stays.push(s);
      added++;
    }
    linkExp(t, s, 'stay');
    syncPlan(t, s, 'stay');
  }
  for (const raw of p.tickets || []) {
    const k = normTicket({ ...raw, id: undefined } as Partial<Ticket>);
    // 시간만 바뀐 같은 기차도 같은 예약으로 본다
    const i = t.tickets.findIndex((x) => tKey(x) === tKey(k));
    if (i >= 0) {
      k.id = t.tickets[i].id;
      t.tickets[i] = k;
      updated++;
    } else {
      k.id = uid();
      t.tickets.push(k);
      added++;
    }
    linkExp(t, k, 'ticket');
    syncPlan(t, k, 'ticket');
  }
  return { added, updated };
}

/** 링크로 보내는 예약 묶음: JSON → UTF-8 → base64url */
export function packToParam(p: BookingPack): string {
  const bytes = new TextEncoder().encode(JSON.stringify(p));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function paramToPack(s: string): BookingPack | null {
  try {
    const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return parsePack(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

/** 예약 날짜가 가장 많이 겹치는 여행 */
export function bestTrip(trips: Trip[], p: BookingPack): Trip | undefined {
  const dates = [
    ...(p.flights || []).map((f) => String(f.dep || '').slice(0, 10)),
    ...(p.stays || []).map((s) => String(s.checkin || '')),
    ...(p.tickets || []).map((k) => String(k.date || '')),
  ].filter(Boolean);
  let best: Trip | undefined;
  let score = 0;
  for (const t of trips) {
    const n = dates.filter((d) => t.start && t.end && d >= t.start && d <= t.end).length;
    if (n > score) {
      score = n;
      best = t;
    }
  }
  return best;
}
