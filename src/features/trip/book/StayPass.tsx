import { nights } from '../../../lib/bookings';
import { fmtD } from '../../../lib/date';
import { hasLL } from '../../../lib/geo';
import { fmtN, toNum } from '../../../lib/money';
import type { Stay } from '../../../types';

export function StayPass({ s, onOpen }: { s: Stay; onOpen: () => void }) {
  const price = toNum(s.price);
  return (
    <button className="pass stitched" onClick={onOpen}>
      <div className="main">
        <div className="ttl">
          <span className="hbadge" aria-hidden="true">H</span>
          {s.name}
        </div>
        <div className="when">{s.checkin ? `${fmtD(s.checkin)} – ${fmtD(s.checkout)} · ${nights(s)}박` : '날짜 미정'}</div>
        {s.addr && <div className="when">{s.addr}</div>}
        {!hasLL(s) && <div className="when warn">위치 없음 · 지도에 안 보여요</div>}
      </div>
      <div className="stub">
        예약번호<b>{s.conf || '-'}</b>
        {price > 0 && (
          <span className="price">
            {fmtN(price)} {s.cur}
          </span>
        )}
        {price > 0 && !s.tob && <small>가계부 미반영</small>}
      </div>
    </button>
  );
}
