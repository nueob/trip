import { fmtD } from '../../../lib/date';
import { fmtN, toNum } from '../../../lib/money';
import type { Ticket } from '../../../types';
import { ToneIcon } from './TicketShell';

const priceText = (k: Ticket) => {
  const p = toNum(k.price);
  return p > 0 ? `${fmtN(p)} ${k.cur}${k.tob ? '' : ' · 가계부 미반영'}` : '';
};

/** 기차표: 크림색 종이 승차권, 위에 노선 색 띠, 역 이름 크게, 칸 나뉜 정보 */
function TrainTicket({ k, onOpen }: { k: Ticket; onOpen(): void }) {
  const pr = priceText(k);
  return (
    <button className="rail" onClick={onOpen} aria-label={`기차 ${k.from} → ${k.to}`}>
      <span className="rail-band">
        <ToneIcon tone="train" size={14} /> 승차권 · {k.title || '열차'}
        <span>{k.date ? fmtD(k.date) : '날짜 미정'}</span>
      </span>
      <span className="rail-st">
        <b>{k.from || '출발역'}</b>
        <i aria-hidden="true">▶</i>
        <b>{k.to || '도착역'}</b>
      </span>
      <span className="rail-grid">
        <span>
          <small>발</small>
          <b>{k.time || '--:--'}</b>
        </span>
        <span>
          <small>착</small>
          <b>{k.endTime || '--:--'}</b>
        </span>
        <span>
          <small>좌석</small>
          <b>{k.seat || '자유석'}</b>
        </span>
        <span>
          <small>인원</small>
          <b>{k.people}명</b>
        </span>
      </span>
      <span className="rail-foot">
        <span>{k.code ? `No. ${k.code}` : ''}</span>
        <span>{pr}</span>
      </span>
    </button>
  );
}

/** 입장권: 왼쪽에 세로로 찢는 꼬리표(ADMIT n), 톱니 가장자리, 화려한 색 */
function AdmitTicket({ k, onOpen }: { k: Ticket; onOpen(): void }) {
  const pr = priceText(k);
  return (
    <button className="admit" onClick={onOpen} aria-label={`입장권 ${k.title}`}>
      <span className="admit-stub">
        <b>ADMIT</b>
        <span>{k.people}</span>
      </span>
      <span className="admit-main">
        <span className="admit-tag">
          <ToneIcon tone="attraction" size={13} /> TICKET
        </span>
        <b className="admit-name">{k.title || '입장권'}</b>
        <span className="admit-when">
          {k.date ? fmtD(k.date) : '날짜 미정'}
          {k.time && <em>{k.time} 입장</em>}
        </span>
        {(k.code || k.seat) && <span className="admit-sub">{[k.seat, k.code && `No. ${k.code}`].filter(Boolean).join(' · ')}</span>}
        {k.addr && <span className="admit-sub">{k.addr}</span>}
        {pr && <span className="admit-sub b">{pr}</span>}
      </span>
    </button>
  );
}

/** 식당 예약: 흰 종이 예약 카드, 아래 지그재그 절단면, 가운데 정렬 */
function TableCard({ k, onOpen }: { k: Ticket; onOpen(): void }) {
  const pr = priceText(k);
  return (
    <button className="table" onClick={onOpen} aria-label={`식당 예약 ${k.title}`}>
      <span className="table-ico" aria-hidden="true">
        <ToneIcon tone="restaurant" size={20} />
      </span>
      <span className="table-kicker">RESERVED</span>
      <b className="table-name">{k.title || '식당'}</b>
      <span className="table-rule" aria-hidden="true" />
      <span className="table-row">
        <span>
          <small>날짜</small>
          <b>{k.date ? fmtD(k.date) : '-'}</b>
        </span>
        <span>
          <small>시간</small>
          <b>{k.time || '-'}</b>
        </span>
        <span>
          <small>인원</small>
          <b>{k.people}명</b>
        </span>
      </span>
      {k.memo && <span className="table-memo">“{k.memo}”</span>}
      {(k.code || pr || k.addr) && <span className="table-sub">{[k.code && `예약번호 ${k.code}`, pr, k.addr].filter(Boolean).join(' · ')}</span>}
    </button>
  );
}

export function TicketPass({ k, onOpen }: { k: Ticket; onOpen: () => void }) {
  if (k.kind === 'train') return <TrainTicket k={k} onOpen={onOpen} />;
  if (k.kind === 'restaurant') return <TableCard k={k} onOpen={onOpen} />;
  return <AdmitTicket k={k} onOpen={onOpen} />;
}
