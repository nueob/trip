import { fmtN, won } from '../../../lib/money';
import type { Trip } from '../../../types';

export function SummaryCard({ trip: t, spent: sp }: { trip: Trip; spent: number }) {
  const pct = t.budget ? Math.min(100, (sp / t.budget) * 100) : 0;
  const over = t.budget > 0 && sp > t.budget;
  const noRate = t.cur !== 'KRW' && !t.rate;
  return (
    <div className="sum stitched">
      <div className="kv">
        <span>총 지출</span>
        <span>{t.people > 1 ? '1인당 ' + won(sp / t.people) : ''}</span>
      </div>
      <div className="big">{won(sp)}</div>
      {t.budget ? (
        <>
          <div className={'bar' + (over ? ' over' : '')} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="예산 대비 지출">
            <i style={{ width: pct + '%' }} />
          </div>
          <div className="kv">
            <span>예산 {won(t.budget)}</span>
            <span>{over ? <b className="overtxt">{won(sp - t.budget)} 초과</b> : '남은 돈 ' + won(t.budget - sp)}</span>
          </div>
        </>
      ) : (
        <p className="hint" style={{ marginTop: 8 }}>
          설정 탭에서 예산을 넣으면 남은 돈을 보여드려요.
        </p>
      )}
      {t.cur !== 'KRW' && (
        <p className="hint" style={{ marginTop: 6 }}>
          {noRate ? <b className="overtxt">환율이 비어 있어요 · 설정 탭에서 입력해 주세요</b> : `환율 1 ${t.cur} = ${fmtN(t.rate)}원 (직접 입력한 값)`}
        </p>
      )}
    </div>
  );
}
