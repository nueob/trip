import type { Place, PlaceCat, Trip } from '../types';
import { addDays, today } from '../lib/date';
import { linkExp } from '../lib/bookings';
import { uid } from '../lib/id';
import { blank, norm } from './normalize';

export function sampleTrip(): Trip {
  const t = blank();
  const start = addDays(today(), 30);
  Object.assign(t, {
    title: '겨울 도쿄 3박 4일',
    city: '도쿄',
    start,
    end: addDays(start, 3),
    cur: 'JPY',
    rate: 9.1,
    budget: 1500000,
    people: 2,
  });
  const P = (name: string, cat: PlaceCat, time: string, lat: number, lng: number, memo = ''): Place => ({
    id: uid(),
    name,
    cat,
    time,
    lat,
    lng,
    memo,
  });
  t.days = [
    {
      items: [
        P('하네다 공항', 'move', '11:20', 35.5494, 139.7798),
        P('츠키지 장외시장', 'food', '13:30', 35.6655, 139.7707, '계란말이, 참치덮밥'),
        P('긴자', 'shop', '15:30', 35.6717, 139.765),
        P('도쿄역 마루노우치', 'sight', '18:00', 35.6812, 139.7671),
      ],
    },
    {
      items: [
        P('센소지', 'sight', '09:00', 35.7148, 139.7967, '아침 일찍 가면 한산해요'),
        P('도쿄 스카이트리', 'sight', '11:30', 35.7101, 139.8107),
        P('우에노 공원', 'sight', '15:00', 35.7156, 139.7745),
      ],
    },
    {
      items: [
        P('메이지 신궁', 'sight', '09:30', 35.6764, 139.6993),
        P('오모테산도', 'cafe', '12:00', 35.6654, 139.7121),
        P('시부야 스크램블 교차로', 'sight', '17:00', 35.6595, 139.7005),
      ],
    },
    {
      items: [
        P('팀랩 플래닛', 'sight', '10:00', 35.6491, 139.7898, '예약 필수'),
        P('하네다 공항', 'move', '16:00', 35.5494, 139.7798),
      ],
    },
  ];
  t.flights = [
    {
      id: uid(),
      airline: '예시항공',
      no: 'XX701',
      from: 'ICN',
      to: 'HND',
      dep: start + 'T08:30',
      arr: start + 'T10:50',
      pnr: 'ABC123',
      seat: '32A',
      price: '420000',
      cur: 'KRW',
      tob: true,
    },
  ];
  t.stays = [
    {
      id: uid(),
      name: '신바시 역 근처 호텔',
      checkin: start,
      checkout: t.end,
      addr: '',
      conf: '',
      price: '96000',
      cur: 'JPY',
      tob: true,
      inPlan: false,
      lat: 35.6662,
      lng: 139.7583,
    },
  ];
  t.expenses = [];
  linkExp(t, t.flights[0], 'flight');
  linkExp(t, t.stays[0], 'stay');
  return norm(t);
}
