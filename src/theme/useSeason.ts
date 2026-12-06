import { useEffect } from 'react';
import { usePrefs } from '../store/prefsStore';
import type { SeasonKey } from '../types';
import { resolveSeason } from './season';

/** 지금 화면의 계절. 자동이면 앱 전체를 오늘 날짜의 계절로 맞춘다 (사용자 요청: 겨울엔 전부 겨울색) */
export function useCurrentSeason(): SeasonKey {
  const pref = usePrefs((s) => s.season);
  return resolveSeason(pref);
}

/** <html data-season>을 맞춘다 */
export function useApplySeason(season: SeasonKey) {
  useEffect(() => {
    document.documentElement.dataset.season = season;
  }, [season]);
}
