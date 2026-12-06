import { SHOP_MAX_PHOTOS, normFlight, normPlace, normShop, normStay, normTicket } from '../data/normalize';
import type { Flight, Place, ShopItem, Stay, Ticket, Trip } from '../types';
import { diffDays } from './date';
import { linkExp } from './bookings';
import { uid } from './id';
import { syncPlan } from './planSync';

/** 붙여넣은 예약 묶음: { flights?, stays?, tickets? } (예약 탭과 같은 모양) */
export interface BookingPack {
  flights?: Partial<Flight>[];
  stays?: Partial<Stay>[];
  tickets?: Partial<Ticket>[];
  /** 일정에 넣을 장소: date(YYYY-MM-DD)로 일차를 정한다 */
  places?: (Partial<Place> & { date?: string })[];
  /** 쇼핑 리스트 */
  shopping?: Partial<ShopItem>[];
}

const fKey = (f: Flight) => `${f.no.replace(/\s/g, '').toUpperCase()}|${f.dep.slice(0, 10)}`;
const sKey = (s: Stay) => (s.conf ? 'c:' + s.conf : `${s.name}|${s.checkin}`);
const tKey = (k: Ticket) => `${k.kind}|${k.title}|${k.code}|${k.date}|${k.from}|${k.to}`;

export function parsePack(raw: string): BookingPack | null {
  try {
    // 폰에서 복사하면 따옴표가 “ ”로 바뀌거나 앞뒤에 다른 글·보이지 않는 문자가 붙기도 한다
    let txt = raw
      .replace(/[\u201C\u201D\u201E\u201F\u2033\uFF02]/g, '"')
      .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
      .replace(/[\u200B-\u200D\uFEFF\u00A0]/g, ' ')
      .trim();
    const a = txt.indexOf('{');
    const b = txt.lastIndexOf('}');
    if (a >= 0 && b > a) txt = txt.slice(a, b + 1);
    const j = JSON.parse(txt);
    if (!j || typeof j !== 'object') return null;
    const arr = (v: unknown) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
    const p: BookingPack = { flights: arr(j.flights), stays: arr(j.stays), tickets: arr(j.tickets), places: arr(j.places), shopping: arr(j.shopping) };
    return p.flights!.length + p.stays!.length + p.tickets!.length + p.places!.length + p.shopping!.length ? p : null;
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
  for (const raw of p.places || []) {
    const i = raw.date && t.start ? diffDays(t.start, raw.date) : null;
    if (i === null || i < 0 || i >= t.days.length) continue;
    const pl = normPlace({ ...raw, id: undefined, ref: undefined });
    const items = t.days[i].items;
    const j = items.findIndex((x) => !x.ref && x.name === pl.name);
    if (j >= 0) {
      pl.id = items[j].id;
      items[j] = pl;
      updated++;
    } else {
      // 시간이 있으면 시간 순서 자리, 없으면 맨 뒤
      const k = pl.time ? items.findIndex((x) => x.time && x.time > pl.time) : -1;
      if (k >= 0) items.splice(k, 0, pl);
      else items.push(pl);
      added++;
    }
  }
  for (const raw of p.shopping || []) {
    const it = normShop({ ...raw, id: undefined });
    const j = t.shopping.findIndex((x) => x.name === it.name);
    if (j >= 0) {
      it.id = t.shopping[j].id;
      // 원래 사진은 두고, 붙여넣은 사진 중 없는 것만 뒤에 붙인다
      const old = t.shopping[j].photos;
      it.photos = [...old, ...it.photos.filter((u) => !old.includes(u))].slice(0, SHOP_MAX_PHOTOS);
      it.done = t.shopping[j].done;
      t.shopping[j] = it;
      updated++;
    } else {
      t.shopping.push(it);
      added++;
    }
  }
  return { added, updated };
}
