import { ECATS, ECOL } from '../../../constants';
import { fmtD } from '../../../lib/date';
import { fmtN, groupByDate, krw, won } from '../../../lib/money';
import { useUi } from '../../../store/uiStore';
import type { Trip } from '../../../types';

export function ExpenseList({ trip: t }: { trip: Trip }) {
  const openSheet = useUi((s) => s.openSheet);
  const groups = groupByDate(t);
  if (!groups.length) return <p className="nothing">아직 지출 기록이 없어요. 아래 버튼으로 추가하세요.</p>;
  return (
    <>
      {groups.map(([d, list]) => (
        <div key={d || 'none'}>
          <div className="gdate">
            {d ? fmtD(d) : '날짜 없음'} · {won(list.reduce((s, e) => s + krw(t, e), 0))}
          </div>
          {list.map((e) => (
            <button key={e.id} className="exp" onClick={() => openSheet({ kind: 'exp', tripId: t.id, id: e.id, data: { ...e } })}>
              <span className="tag" style={{ color: ECOL[e.cat] || '#888' }}>
                {ECATS[e.cat] || '기타'}
              </span>
              <span className="nm">
                {e.title || ECATS[e.cat]}
                <small>{[e.pay, e.memo].filter(Boolean).join(' · ')}</small>
              </span>
              <span className="price">
                {fmtN(e.amount)} {e.cur}
                {e.cur !== 'KRW' && <small>{won(krw(t, e))}</small>}
              </span>
            </button>
          ))}
        </div>
      ))}
    </>
  );
}
