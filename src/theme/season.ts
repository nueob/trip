import type { SeasonKey, SeasonPref } from '../types';
import { pd } from '../lib/date';

export const seasonOf = (month: number): SeasonKey =>
  month === 12 || month <= 2 ? 'winter' : month <= 5 ? 'spring' : month <= 8 ? 'summer' : 'autumn';

/** 자동 모드: 홈은 오늘, 여행 화면은 그 여행의 출발일 기준 */
export function resolveSeason(pref: SeasonPref, tripStart?: string): SeasonKey {
  if (pref !== 'auto') return pref;
  const d = pd(tripStart) || new Date();
  return seasonOf(d.getMonth() + 1);
}
