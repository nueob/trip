import { fmtDT } from '../../../lib/date';
import { fmtN, toNum } from '../../../lib/money';
import type { Flight } from '../../../types';

/** 보딩패스 스타일 항공권 카드 */
export function FlightPass({ f, onOpen }: { f: Flight; onOpen: () => void }) {
  const price = toNum(f.price);
  return (
    <button className="pass stitched" onClick={onOpen}>
      <div className="main">
        <div className="route">
          <span>{f.from || '출발'}</span>
          <i />
          <span>{f.to || '도착'}</span>
        </div>
        <div className="when">
          {fmtDT(f.dep)}
          {f.arr ? ' → ' + fmtDT(f.arr) : ''}
        </div>
        <div className="when">{[f.airline, f.no].filter(Boolean).join(' ')}</div>
        {price > 0 && (
          <div className="price">
            {fmtN(price)} {f.cur}
            {!f.tob && <small> · 가계부 미반영</small>}
          </div>
        )}
      </div>
      <div className="stub">
        편명<b>{f.no || '-'}</b>
        예약번호<b>{f.pnr || '-'}</b>
        {f.seat && (
          <>
            좌석<b>{f.seat}</b>
          </>
        )}
      </div>
    </button>
  );
}
