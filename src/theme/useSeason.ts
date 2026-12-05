import { useEffect } from 'react';
import { useMatch } from 'react-router';
import { usePrefs } from '../store/prefsStore';
import { useTrips } from '../store/tripStore';
import type { SeasonKey } from '../types';
import { resolveSeason } from './season';

/** 지금 화면의 계절 (여행 화면이면 그 여행의 출발일 기준) */
export function useCurrentSeason(): SeasonKey {
  const pref = usePrefs((s) => s.season);
  const m = useMatch('/trip/:id/*');
  const start = useTrips((s) => (m?.params.id ? s.trips[m.params.id]?.start : undefined));
  return resolveSeason(pref, start);
}

/** <html data-season>을 맞춘다 */
export function useApplySeason(season: SeasonKey) {
  useEffect(() => {
    document.documentElement.dataset.season = season;
  }, [season]);
}
