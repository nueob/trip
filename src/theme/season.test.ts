import { describe, expect, it } from 'vitest';
import { resolveSeason, seasonOf } from './season';

describe('season', () => {
  it('월별 계절', () => {
    expect([12, 1, 2].map(seasonOf)).toEqual(['winter', 'winter', 'winter']);
    expect([3, 5].map(seasonOf)).toEqual(['spring', 'spring']);
    expect([6, 8].map(seasonOf)).toEqual(['summer', 'summer']);
    expect([9, 11].map(seasonOf)).toEqual(['autumn', 'autumn']);
  });
  it('자동이면 여행 출발일 기준', () => {
    expect(resolveSeason('auto', '2024-05-10')).toBe('spring');
    expect(resolveSeason('auto', '2023-10-06')).toBe('autumn');
    expect(resolveSeason('summer', '2023-10-06')).toBe('summer');
  });
});
