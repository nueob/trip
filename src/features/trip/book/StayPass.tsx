import { nights } from '../../../lib/bookings';
import { fmtD } from '../../../lib/date';
import { hasLL } from '../../../lib/geo';
import { fmtN, toNum } from '../../../lib/money';
import type { Stay } from '../../../types';
import { StubRow, TicketShell } from './TicketShell';

/** 호텔 키카드: 체크인·체크아웃 두 칸과 박 수 */
export function StayPass({ s, onOpen }: { s: Stay; onOpen: () => void }) {
  const price = toNum(s.price);
  const n = nights(s);
  return (
    <TicketShell
      tone="stay"
      label="HOTEL"
      onOpen={onOpen}
      aria={`숙소 ${s.name}`}
      stub={
        <>
          {n > 0 && <b className="tk-big">{n}박</b>}
          <StubRow k="예약번호" v={s.conf} />
        </>
      }
    >
      <b className="tk-title">{s.name || '숙소'}</b>
      <span className="tk-cols">
        <span>
          <small>체크인</small>
          <b>{s.checkin ? fmtD(s.checkin) : '-'}</b>
        </span>
        <span>
          <small>체크아웃</small>
          <b>{s.checkout ? fmtD(s.checkout) : '-'}</b>
        </span>
      </span>
      {s.addr && <span className="tk-sub">{s.addr}</span>}
      {!hasLL(s) && <span className="tk-sub warn">위치 없음 · 지도에 안 보여요</span>}
      {price > 0 && (
        <span className="tk-price">
          {fmtN(price)} {s.cur}
          {!s.tob && <small> · 가계부 미반영</small>}
        </span>
      )}
    </TicketShell>
  );
}
