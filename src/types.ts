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
  /** 현금이 필요한 곳 (뱃지 표시) */
  cash?: boolean;
  /** 구글 별점(1~5)과 리뷰 수 */
  rating?: number;
  ratingN?: number;
  /** 예약(숙소·기차·입장권·식당)에서 자동으로 넣은 장소면 그 예약 id (기차 도착은 id:to, 체크아웃은 id:out) */
  ref?: string;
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
  /** 일정에 자동으로 넣기 */
  inPlan: boolean;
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

/** 항공·숙소 말고 다른 예약: 기차(버스), 입장권·어트랙션, 식당 */
export type TicketKind = 'train' | 'attraction' | 'restaurant';
export interface Ticket {
  id: string;
  kind: TicketKind;
  /** 열차 이름·편명 / 시설 이름 / 식당 이름 */
  title: string;
  /** 기차: 출발역·도착역 */
  from: string;
  to: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm 출발·입장·예약 시각 */
  time: string;
  /** HH:mm 도착 시각 (기차) */
  endTime: string;
  people: number;
  /** 좌석 (호차·좌석) */
  seat: string;
  /** 예약번호 */
  code: string;
  addr: string;
  price: string | number;
  cur: string;
  tob: boolean;
  /** 일정에 자동으로 넣기 */
  inPlan: boolean;
  memo: string;
  /** 장소 위치 (기차는 출발역) */
  lat: number | null;
  lng: number | null;
  /** 기차 도착역 위치 */
  lat2: number | null;
  lng2: number | null;
}

/** 쇼핑 리스트 항목. 사진은 줄인 data URL로 여행 안에 함께 저장 */
export interface ShopItem {
  id: string;
  name: string;
  /** 어디서 살지 (가게, 동네) */
  store: string;
  /** 0이면 가격 미정 */
  price: number;
  cur: string;
  qty: number;
  memo: string;
  photos: string[];
  done: boolean;
  /** 현금으로 사야 하는 것 (뱃지 표시) */
  cash?: boolean;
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
  tickets: Ticket[];
  expenses: Expense[];
  shopping: ShopItem[];
  /** 사용자가 올린 대표 사진(작게 줄인 data URL). 없으면 도시 기본 사진 */
  cover?: string;
  updated: number;
}

export type SeasonKey = 'spring' | 'summer' | 'autumn' | 'winter';
export type SeasonPref = SeasonKey | 'auto';
