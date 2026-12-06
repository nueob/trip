import { fmtDT } from '../../../lib/date';
import { fmtN, toNum } from '../../../lib/money';
import type { Flight } from '../../../types';
import { StubRow, TicketShell, ToneIcon } from './TicketShell';

/** 보딩패스: 큰 공항 코드와 비행기 선 */
export function FlightPass({ f, onOpen }: { f: Flight; onOpen: () => void }) {
  const price = toNum(f.price);
  return (
    <TicketShell
      tone="flight"
      label="BOARDING PASS"
      onOpen={onOpen}
      aria={`항공권 ${f.from} → ${f.to} ${fmtDT(f.dep)}`}
      stub={
        <>
          <StubRow k="편명" v={f.no || '-'} />
          <StubRow k="좌석" v={f.seat} />
          <StubRow k="예약번호" v={f.pnr} />
        </>
      }
    >
      <span className="tk-route">
        <span className="tk-code">
          <b>{f.from || '출발'}</b>
          <small>{f.dep ? f.dep.slice(11, 16) : ''}</small>
        </span>
        <span className="tk-line" aria-hidden="true">
          <ToneIcon tone="flight" size={20} />
        </span>
        <span className="tk-code r">
          <b>{f.to || '도착'}</b>
          <small>{f.arr ? f.arr.slice(11, 16) : ''}</small>
        </span>
      </span>
      <span className="tk-sub">
        {f.dep ? fmtDT(f.dep).replace(/ \d\d:\d\d$/, '') : '날짜 미정'}
        {f.airline ? ' · ' + f.airline : ''}
      </span>
      {price > 0 && (
        <span className="tk-price">
          {fmtN(price)} {f.cur}
          {!f.tob && <small> · 가계부 미반영</small>}
        </span>
      )}
    </TicketShell>
  );
}
