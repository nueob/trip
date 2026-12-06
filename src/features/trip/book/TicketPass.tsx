import { fmtD } from '../../../lib/date';
import { fmtN, toNum } from '../../../lib/money';
import type { Ticket } from '../../../types';
import { StubRow, TicketShell, ToneIcon } from './TicketShell';

const LABEL = { train: 'TRAIN TICKET', attraction: 'ADMISSION', restaurant: 'RESERVATION' } as const;

/** 기차표 / 입장권 / 식당 예약 카드 */
export function TicketPass({ k, onOpen }: { k: Ticket; onOpen: () => void }) {
  const price = toNum(k.price);
  const when = [k.date ? fmtD(k.date) : '날짜 미정', k.time].filter(Boolean).join(' ');
  const priceEl = price > 0 && (
    <span className="tk-price">
      {fmtN(price)} {k.cur}
      {!k.tob && <small> · 가계부 미반영</small>}
    </span>
  );

  if (k.kind === 'train')
    return (
      <TicketShell
        tone="train"
        label={LABEL.train}
        onOpen={onOpen}
        aria={`기차 ${k.from} → ${k.to} ${when}`}
        stub={
          <>
            <StubRow k="열차" v={k.title || '-'} />
            <StubRow k="좌석" v={k.seat} />
            <StubRow k="예약번호" v={k.code} />
          </>
        }
      >
        <span className="tk-route">
          <span className="tk-code">
            <b className="st">{k.from || '출발역'}</b>
            <small>{k.time}</small>
          </span>
          <span className="tk-line rail" aria-hidden="true">
            <ToneIcon tone="train" size={18} />
          </span>
          <span className="tk-code r">
            <b className="st">{k.to || '도착역'}</b>
            <small>{k.endTime}</small>
          </span>
        </span>
        <span className="tk-sub">{k.date ? fmtD(k.date) : '날짜 미정'}{k.people > 1 ? ` · ${k.people}명` : ''}</span>
        {priceEl}
      </TicketShell>
    );

  const isFood = k.kind === 'restaurant';
  return (
    <TicketShell
      tone={k.kind}
      label={LABEL[k.kind]}
      onOpen={onOpen}
      aria={`${isFood ? '식당 예약' : '입장권'} ${k.title} ${when}`}
      stub={
        <>
          <b className="tk-big">{k.people}명</b>
          <StubRow k={isFood ? '예약번호' : '티켓번호'} v={k.code} />
        </>
      }
    >
      <b className="tk-title">{k.title || (isFood ? '식당' : '입장권')}</b>
      <span className="tk-cols">
        <span>
          <small>날짜</small>
          <b>{k.date ? fmtD(k.date) : '-'}</b>
        </span>
        <span>
          <small>{isFood ? '예약 시간' : '입장 시간'}</small>
          <b>{k.time || '-'}</b>
        </span>
      </span>
      {k.addr && <span className="tk-sub">{k.addr}</span>}
      {k.memo && <span className="tk-sub">{k.memo}</span>}
      {priceEl}
    </TicketShell>
  );
}
