export type PlaceCat = 'sight' | 'food' | 'cafe' | 'shop' | 'stay' | 'move' | 'etc';
export type ExpenseCat = 'air' | 'stay' | 'move' | 'food' | 'sight' | 'shop' | 'etc';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Place {
  id: string;
  name: string;
  cat: PlaceCat;
  time: string;
  memo: string;
  lat: number | null;
  lng: number | null;
}

export interface Day {
  items: Place[];
}

export interface Flight {
  id: string;
  airline: string;
  no: string;
  from: string;
  to: string;
  /** YYYY-MM-DDTHH:mm (로컬 시각) */
  dep: string;
  arr: string;
  pnr: string;
  seat: string;
  price: string | number;
  cur: string;
  /** 가계부에 반영 */
  tob: boolean;
}

export interface Stay {
  id: string;
  name: string;
  checkin: string;
  checkout: string;
  addr: string;
  conf: string;
  price: string | number;
  cur: string;
  tob: boolean;
  lat: number | null;
  lng: number | null;
}

export interface Expense {
  id: string;
  /** 예약(항공/숙소)에서 자동 생성된 경우 그 예약 id */
  ref?: string;
  amount: number;
  cur: string;
  cat: ExpenseCat;
  title: string;
  date: string;
  pay: string;
  memo: string;
}

export interface Trip {
  id: string;
  title: string;
  city: string;
  start: string;
  end: string;
  cur: string;
  /** 1 현지통화 = rate 원 */
  rate: number;
  budget: number;
  people: number;
  days: Day[];
  flights: Flight[];
  stays: Stay[];
  expenses: Expense[];
  /** 사용자가 올린 대표 사진(작게 줄인 data URL). 없으면 도시 기본 사진 */
  cover?: string;
  updated: number;
}

export type SeasonKey = 'spring' | 'summer' | 'autumn' | 'winter';
export type SeasonPref = SeasonKey | 'auto';
