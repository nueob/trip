import { describe, expect, it } from 'vitest';
import { gLeg, gRoutes, hav, km, legs, llStr, parseLL } from './geo';

describe('parseLL', () => {
  it('좌표 문자열', () => {
    expect(parseLL('35.7148, 139.7967')).toEqual({ lat: 35.7148, lng: 139.7967 });
    expect(parseLL(' -33.86,151.21 ')).toEqual({ lat: -33.86, lng: 151.21 });
  });
  it('구글맵 @lat,lng', () => {
    expect(parseLL('https://www.google.com/maps/place/x/@35.6595,139.7005,17z')).toEqual({ lat: 35.6595, lng: 139.7005 });
  });
  it('구글맵 !3d!4d가 @보다 우선', () => {
    expect(parseLL('https://www.google.com/maps/place/x/@35.1,139.1,17z/data=!3d35.6595!4d139.7005')).toEqual({
      lat: 35.6595,
      lng: 139.7005,
    });
  });
  it('q= / query= 형식', () => {
    expect(parseLL('https://maps.google.com/?q=37.5665,126.978')).toEqual({ lat: 37.5665, lng: 126.978 });
    expect(parseLL('https://www.google.com/maps/search/?api=1&query=37.5665%2C126.978')).toEqual({ lat: 37.5665, lng: 126.978 });
  });
  it('범위 밖이나 엉뚱한 입력은 null', () => {
    expect(parseLL('95.0, 10.0')).toBeNull();
    expect(parseLL('센소지')).toBeNull();
    expect(parseLL('')).toBeNull();
  });
});

describe('거리와 동선', () => {
  const a = { lat: 37.5665, lng: 126.978 };
  const b = { lat: 35.1796, lng: 129.0756 };
  it('서울-부산 약 325km', () => {
    expect(hav(a, b)).toBeGreaterThan(320);
    expect(hav(a, b)).toBeLessThan(330);
  });
  it('km 표기', () => {
    expect(km(0.42)).toBe('420m');
    expect(km(3.456)).toBe('3.5km');
  });
  it('legs는 위치 없는 장소를 건너뛴다', () => {
    const r = legs([a, { lat: null, lng: null }, b, a]);
    expect(r.legs[0]).toBeNull();
    expect(r.legs[1]).toBeNull();
    expect(r.legs[2]).toBeNull();
    expect(r.legs[3]).toBeGreaterThan(300);
    expect(r.total).toBeCloseTo(r.legs[3]!);
  });
  it('gRoutes는 10곳씩 나누고 묶음끼리 이어진다', () => {
    expect(gRoutes([a])).toEqual([]);
    const pts = Array.from({ length: 13 }, (_, i) => ({ lat: 35 + i / 100, lng: 139 }));
    const r = gRoutes([...pts.slice(0, 5), { lat: null, lng: null }, ...pts.slice(5)]);
    expect(r).toHaveLength(2);
    const stops = r.map((u) => new URL(u).pathname.replace('/maps/dir/', '').split('/'));
    expect(stops[0]).toHaveLength(10);
    expect(stops[0][0]).toBe('35,139');
    expect(stops[1][0]).toBe(stops[0][9]); // 이어지게
    expect(stops[1].at(-1)).toBe('35.12,139');
    expect(new URL(r[0]).searchParams.get('hl')).toBe('ko');
    expect(gRoutes(pts.slice(0, 10))).toHaveLength(1);
  });
  it('gLeg는 대중교통 구간 길찾기', () => {
    const u = new URL(gLeg({ lat: 35.1, lng: 139.2 }, { lat: 35.3, lng: 139.4 }));
    expect(u.searchParams.get('origin')).toBe('35.1,139.2');
    expect(u.searchParams.get('destination')).toBe('35.3,139.4');
    expect(u.searchParams.get('travelmode')).toBe('transit');
    expect(gLeg({ lat: null, lng: null }, { lat: 1, lng: 1 })).toBe('');
  });
  it('llStr', () => {
    expect(llStr({ lat: 1.23456789, lng: 2 })).toBe('1.23457, 2.00000');
    expect(llStr({ lat: null, lng: null })).toBe('');
  });
});

import { nameVariants } from './geocode';
describe('nameVariants', () => {
  it('띄어쓰기와 지점명을 바꾼 후보를 만든다', () => {
    expect(nameVariants('나리타 국제공항')).toEqual(['나리타 국제공항', '나리타국제공항']);
    expect(nameVariants('흑본오겹 함덕 점')).toEqual(['흑본오겹 함덕 점', '흑본오겹함덕점', '흑본오겹']);
    expect(nameVariants('센소지')).toEqual(['센소지']);
  });
});
