import { describe, expect, it } from 'vitest';
import { addDays, dateOf, dday, diffDays, fmtD, fmtRange, nDays, pd, ymd } from './date';

describe('date', () => {
  it('pd는 YYYY-MM-DD를 로컬 자정으로 파싱한다 (UTC 아님)', () => {
    const d = pd('2026-05-01')!;
    expect(d.getFullYear()).toBe(2026);
    expect(d.getMonth()).toBe(4);
    expect(d.getDate()).toBe(1);
    expect(d.getHours()).toBe(0);
    expect(ymd(d)).toBe('2026-05-01');
    expect(pd('2026-05-01T23:45')!.getDate()).toBe(1);
    expect(pd('')).toBeNull();
    expect(pd('nope')).toBeNull();
  });
  it('addDays는 월/연 경계를 넘는다', () => {
    expect(addDays('2025-12-30', 3)).toBe('2026-01-02');
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDays('', 1)).toBe('');
  });
  it('diffDays와 nDays', () => {
    expect(diffDays('2025-09-27', '2025-10-07')).toBe(10);
    expect(nDays({ start: '2025-09-27', end: '2025-10-07', days: [] })).toBe(11);
    expect(nDays({ start: '', end: '', days: [{ items: [] }, { items: [] }] })).toBe(2);
    expect(nDays({ start: '', end: '', days: [] })).toBe(1);
  });
  it('fmtD는 요일을 붙인다', () => {
    expect(fmtD('2026-05-01')).toBe('5.1(금)');
    expect(dateOf({ start: '2026-05-01' }, 2)).toBe('2026-05-03');
  });
  it('dday', () => {
    expect(dday({ start: '2026-05-10', end: '2026-05-12' }, '2026-05-01')).toBe('D-9');
    expect(dday({ start: '2026-05-10', end: '2026-05-12' }, '2026-05-10')).toBe('여행 중');
    expect(dday({ start: '2026-05-10', end: '2026-05-12' }, '2026-05-12')).toBe('여행 중');
    expect(dday({ start: '2026-05-10', end: '2026-05-12' }, '2026-05-13')).toBe('다녀옴');
    expect(dday({ start: '2026-05-10', end: '' }, '2026-05-10')).toBe('D-DAY');
    expect(dday({ start: '', end: '' })).toBe('');
  });
  it('fmtRange는 연도를 넣는다', () => {
    expect(fmtRange('2024-05-10', '2024-05-14')).toBe('2024. 5.10(금) – 5.14(화)');
    expect(fmtRange('2025-12-30', '2026-01-02')).toBe('2025. 12.30(화) – 2026. 1.2(금)');
    expect(fmtRange('', '')).toBe('날짜 미정');
  });
});
