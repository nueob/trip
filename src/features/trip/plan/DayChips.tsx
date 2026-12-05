import { dayColor } from '../../../constants';
import { dateOf, fmtD } from '../../../lib/date';
import { useUi } from '../../../store/uiStore';
import type { Trip } from '../../../types';

export function DayChips({ trip: t }: { trip: Trip }) {
  const day = useUi((s) => s.day);
  const setDay = useUi((s) => s.setDay);
  return (
    <div className="chips scroll" role="group" aria-label="일차 고르기">
      <button className={day < 0 ? 'on' : undefined} aria-pressed={day < 0} onClick={() => setDay(-1)}>
        전체
      </button>
      {t.days.map((_, i) => (
        <button
          key={i}
          className={day === i ? 'on' : undefined}
          aria-pressed={day === i}
          style={{ ['--c' as string]: dayColor(i) }}
          onClick={() => setDay(i)}
        >
          {i + 1}일차
          {t.start && <small>{fmtD(dateOf(t, i))}</small>}
        </button>
      ))}
    </div>
  );
}
