import { nights } from '../../../lib/bookings';
import { fmtD } from '../../../lib/date';
import { hasLL } from '../../../lib/geo';
import { fmtN, toNum } from '../../../lib/money';
import type { Stay } from '../../../types';
import { ToneIcon } from './TicketShell';

/** 호텔 객실 키카드: 위에 마그네틱 띠, 금빛 칩, 체크인·체크아웃 */
export function StayPass({ s, onOpen }: { s: Stay; onOpen: () => void }) {
  const price = toNum(s.price);
  const n = nights(s);
  return (
    <button className="key" onClick={onOpen} aria-label={`숙소 ${s.name}`}>
      <span className="key-strip" aria-hidden="true" />
      <span className="key-body">
        <span className="key-top">
          <span className="key-chip" aria-hidden="true" />
          <span className="key-brand">
            <ToneIcon tone="stay" size={14} /> ROOM KEY
          </span>
          {n > 0 && <b className="key-n">{n}박</b>}
        </span>
        <b className="key-name">{s.name || '숙소'}</b>
        <span className="key-dates">
          <span>
            <small>CHECK-IN</small>
            <b>{s.checkin ? fmtD(s.checkin) : '-'}</b>
          </span>
          <i aria-hidden="true">→</i>
          <span>
            <small>CHECK-OUT</small>
            <b>{s.checkout ? fmtD(s.checkout) : '-'}</b>
          </span>
        </span>
        <span className="key-foot">
          {s.conf && <span>예약번호 {s.conf}</span>}
          {price > 0 && (
            <span>
              {fmtN(price)} {s.cur}
              {!s.tob && ' · 가계부 미반영'}
            </span>
          )}
        </span>
        {s.addr && <span className="key-addr">{s.addr}</span>}
        {!hasLL(s) && <span className="key-addr warn">위치 없음 · 지도에 안 보여요</span>}
      </span>
    </button>
  );
}
