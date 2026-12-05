import { SEASONS } from '../../constants';
import { usePrefs } from '../../store/prefsStore';
import { toast } from '../../store/uiStore';
import { SeasonDeco, Hill } from '../../theme/SeasonScene';
import { seasonOf } from '../../theme/season';
import type { SeasonPref } from '../../types';

export function SeasonPicker() {
  const pref = usePrefs((s) => s.season);
  const setSeason = usePrefs((s) => s.setSeason);
  const real = seasonOf(new Date().getMonth() + 1);
  const D: Record<SeasonPref, string> = {
    auto: '지금은 ' + SEASONS[real],
    spring: '핑크 · 벚꽃잎',
    summer: '바다색 · 물방울',
    autumn: '단풍색 · 낙엽',
    winter: '노을 하늘 · 눈',
  };
  return (
    <div className="sgrid">
      {(Object.keys(SEASONS) as SeasonPref[]).map((k) => (
        <button
          key={k}
          className={'sopt' + (pref === k ? ' on' : '')}
          aria-pressed={pref === k}
          data-season={k === 'auto' ? undefined : k}
          onClick={() => {
            setSeason(k);
            toast(SEASONS[k] + ' 테마로 바꿨어요');
          }}
        >
          <span className={'pv' + (k === 'auto' ? ' split' : '')} data-season={k === 'auto' ? real : k}>
            <SeasonDeco compact />
            <Hill />
          </span>
          <b>{SEASONS[k]}</b>
          <small>{D[k]}</small>
        </button>
      ))}
    </div>
  );
}
