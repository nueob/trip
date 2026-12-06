import type { Day, Expense, Flight, Place, ShopItem, Stay, Ticket, TicketKind, Trip } from '../types';
import { CATS, ECATS } from '../constants';
import { nDays } from '../lib/date';
import { nn } from '../lib/geo';
import { uid } from '../lib/id';

const str = (v: unknown) => (v === null || v === undefined ? '' : String(v));

export function blank(): Trip {
  return {
    id: uid(),
    title: '',
    city: '',
    start: '',
    end: '',
    cur: 'KRW',
    rate: 1,
    budget: 0,
    people: 1,
    days: [],
    flights: [],
    stays: [],
    expenses: [],
    shopping: [],
    tickets: [],
    updated: Date.now(),
  };
}

export function normPlace(p: Partial<Place>): Place {
  return {
    id: str(p.id) || uid(),
    name: str(p.name),
    cat: p.cat && p.cat in CATS ? p.cat : 'etc',
    time: str(p.time),
    memo: str(p.memo),
    lat: nn(p.lat),
    lng: nn(p.lng),
    ...(p.ref ? { ref: str(p.ref) } : {}),
    ...(p.cash ? { cash: true } : {}),
    ...(+(p.rating as number) > 0 ? { rating: +(p.rating as number), ratingN: Math.max(0, Math.floor(+(p.ratingN as number) || 0)) } : {}),
  };
}

export function normFlight(f: Partial<Flight>): Flight {
  return {
    id: str(f.id) || uid(),
    airline: str(f.airline),
    no: str(f.no),
    from: str(f.from),
    to: str(f.to),
    dep: str(f.dep),
    arr: str(f.arr),
    pnr: str(f.pnr),
    seat: str(f.seat),
    price: f.price ?? '',
    cur: str(f.cur) || 'KRW',
    tob: f.tob !== false,
  };
}

export function normStay(s: Partial<Stay>): Stay {
  return {
    id: str(s.id) || uid(),
    name: str(s.name),
    checkin: str(s.checkin),
    checkout: str(s.checkout),
    addr: str(s.addr),
    conf: str(s.conf),
    price: s.price ?? '',
    cur: str(s.cur) || 'KRW',
    tob: s.tob !== false,
    inPlan: s.inPlan !== false,
    lat: nn(s.lat),
    lng: nn(s.lng),
  };
}

function normExpense(e: Partial<Expense>): Expense {
  const out: Expense = {
    id: str(e.id) || uid(),
    amount: +(e.amount as number) || 0,
    cur: str(e.cur) || 'KRW',
    cat: e.cat && e.cat in ECATS ? e.cat : 'etc',
    title: str(e.title),
    date: str(e.date),
    pay: str(e.pay),
    memo: str(e.memo),
  };
  if (e.ref) out.ref = str(e.ref);
  return out;
}

const TKINDS: TicketKind[] = ['train', 'attraction', 'restaurant'];
export function normTicket(raw: Partial<Ticket> | null): Ticket {
  const x: Partial<Ticket> = raw && typeof raw === 'object' ? raw : {};
  return {
    id: str(x.id) || uid(),
    kind: TKINDS.includes(x.kind as TicketKind) ? (x.kind as TicketKind) : 'attraction',
    title: str(x.title),
    from: str(x.from),
    to: str(x.to),
    date: str(x.date),
    time: str(x.time),
    endTime: str(x.endTime),
    people: Math.max(1, Math.floor(+(x.people as number) || 1)),
    seat: str(x.seat),
    code: str(x.code),
    addr: str(x.addr),
    price: x.price === undefined || x.price === null ? '' : (x.price as string | number),
    cur: str(x.cur) || 'KRW',
    tob: x.tob !== false,
    inPlan: x.inPlan !== false,
    memo: str(x.memo),
    lat: nn(x.lat),
    lng: nn(x.lng),
    lat2: nn(x.lat2),
    lng2: nn(x.lng2),
  };
}

export const SHOP_MAX_PHOTOS = 4;
export function normShop(raw: Partial<ShopItem> | null): ShopItem {
  const x: Partial<ShopItem> = raw && typeof raw === 'object' ? raw : {};
  return {
    id: str(x.id) || uid(),
    name: str(x.name),
    store: str(x.store),
    price: Math.max(0, +(x.price as number) || 0),
    cur: str(x.cur) || 'KRW',
    qty: Math.max(1, Math.floor(+(x.qty as number) || 1)),
    memo: str(x.memo),
    photos: arr<unknown>(x.photos).filter((u): u is string => typeof u === 'string' && (u.startsWith('data:image/') || /^https:\/\/\S+$/.test(u))).slice(0, SHOP_MAX_PHOTOS),
    done: !!x.done,
    ...(x.cash ? { cash: true } : {}),
  };
}

const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

/**
 * 어떤 모양의 입력이든 Trip으로 정리한다 (백업 되살리기, 가져오기, 저장소 읽기에 사용).
 * 일차 수는 날짜에 맞추고, 날짜가 줄어 넘친 일차의 장소는 마지막 날로 옮긴다.
 */
export function norm(input: unknown): Trip {
  const t = (input && typeof input === 'object' ? input : {}) as Partial<Trip> & Record<string, unknown>;
  const cur = str(t.cur) || 'KRW';
  const out: Trip = {
    id: str(t.id) || uid(),
    title: str(t.title),
    city: str(t.city),
    start: str(t.start),
    end: str(t.end),
    cur,
    rate: +(t.rate as number) || (cur === 'KRW' ? 1 : 0),
    budget: +(t.budget as number) || 0,
    people: Math.max(1, Math.floor(+(t.people as number) || 1)),
    days: arr<Partial<Day>>(t.days).map((d) => ({ items: arr<Partial<Place>>(d && d.items).map(normPlace) })),
    flights: arr<Partial<Flight>>(t.flights).map(normFlight),
    stays: arr<Partial<Stay>>(t.stays).map(normStay),
    expenses: arr<Partial<Expense>>(t.expenses).map(normExpense),
    shopping: arr<Partial<ShopItem>>(t.shopping).map(normShop),
    tickets: arr<Partial<Ticket>>(t.tickets).map(normTicket),
    updated: +(t.updated as number) || Date.now(),
  };
  if (typeof t.cover === 'string' && t.cover.startsWith('data:image/')) out.cover = t.cover;
  if (out.start && !out.end) out.end = out.start;
  const n = nDays(out);
  while (out.days.length < n) out.days.push({ items: [] });
  if (out.start && out.end && out.days.length > n) {
    const extra = out.days.splice(n).flatMap((d) => d.items);
    out.days[n - 1].items.push(...extra);
  }
  return out;
}
