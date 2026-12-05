import { ECATS, ECOL } from '../../../constants';
import { today } from '../../../lib/date';
import { byCategory, byDate, dateLabel, totalKrw } from '../../../lib/money';
import { useUi } from '../../../store/uiStore';
import type { Trip } from '../../../types';
import { BarRows } from './BarRows';
import { ExpenseList } from './ExpenseList';
import { SummaryCard } from './SummaryCard';
import './money.css';

export function MoneyTab({ trip: t }: { trip: Trip }) {
  const openSheet = useUi((s) => s.openSheet);
  const sp = totalKrw(t);
  const add = () => {
    const td = today();
    openSheet({
      kind: 'exp',
      tripId: t.id,
      data: { cur: t.cur, cat: 'food', pay: '카드', date: t.start && td >= t.start && td <= t.end ? td : t.start || td },
    });
  };
  return (
    <>
      <SummaryCard trip={t} spent={sp} />
      {t.expenses.length > 0 && (
        <>
          <BarRows title="분류별" rows={byCategory(t).map(([k, v]) => ({ key: k, label: ECATS[k] || '기타', value: v, color: ECOL[k] }))} />
          <BarRows title="날짜별" rows={byDate(t).map(([k, v]) => ({ key: k, label: dateLabel(t, k), value: v }))} />
        </>
      )}
      <ExpenseList trip={t} />
      <button className="fab" onClick={add}>
        + 지출 기록
      </button>
    </>
  );
}
