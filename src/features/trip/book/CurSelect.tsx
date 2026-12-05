import type { Trip } from '../../../types';

/** 통화: 원화와 여행 현지통화 중에서 고른다 */
export function CurSelect({ trip, value, onChange, first = 'KRW' }: { trip: Trip; value: string; onChange: (v: string) => void; first?: string }) {
  const list = [...new Set([first, first === 'KRW' ? trip.cur : 'KRW', value].filter(Boolean))];
  return (
    <label>
      통화
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {list.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
    </label>
  );
}
