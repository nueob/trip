import type { ReactNode } from 'react';
import { TICKET_INFO } from '../../../lib/bookings';
import { useUi } from '../../../store/uiStore';
import type { TicketKind, Trip } from '../../../types';
import { FlightPass } from './FlightPass';
import { StayPass } from './StayPass';
import { TicketPass } from './TicketPass';
import { ToneIcon, type Tone } from './TicketShell';
import './book.css';

const KINDS: TicketKind[] = ['train', 'attraction', 'restaurant'];

/** 예약: 항공·숙소·기차·입장권·식당을 표 모양으로 */
export function BookTab({ trip: t }: { trip: Trip }) {
  const openSheet = useUi((s) => s.openSheet);
  const fl = [...t.flights].sort((a, b) => (a.dep || '').localeCompare(b.dep || ''));
  const sts = [...t.stays].sort((a, b) => (a.checkin || '').localeCompare(b.checkin || ''));
  const tk = (k: TicketKind) => t.tickets.filter((x) => x.kind === k).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  const add: { tone: Tone; label: string; go(): void }[] = [
    { tone: 'flight', label: '항공', go: () => openSheet({ kind: 'flight', tripId: t.id, data: { tob: true, cur: 'KRW' } }) },
    { tone: 'stay', label: '숙소', go: () => openSheet({ kind: 'stay', tripId: t.id, data: { tob: true, cur: t.cur, checkin: t.start, checkout: t.end } }) },
    ...KINDS.map((k) => ({
      tone: k as Tone,
      label: TICKET_INFO[k].add,
      go: () => openSheet({ kind: 'ticket', tripId: t.id, data: { kind: k, tob: true, cur: t.cur, people: 1, date: t.start } }),
    })),
  ];
  const empty = !fl.length && !sts.length && !t.tickets.length;

  const Sec = ({ tone, title, n, children }: { tone: Tone; title: string; n: number; children: ReactNode }) =>
    n ? (
      <section className="bsec">
        <h3 className={'bsec-h tkc-' + tone}>
          <ToneIcon tone={tone} size={16} /> {title} <small>{n}</small>
        </h3>
        <div className="tks">{children}</div>
      </section>
    ) : null;

  return (
    <>
      <div className="addbar" role="group" aria-label="예약 추가">
        {add.map((a) => (
          <button key={a.tone} className={'addchip tkc-' + a.tone} onClick={a.go}>
            <ToneIcon tone={a.tone} size={16} />+ {a.label}
          </button>
        ))}
      </div>
      {empty && <p className="nothing">항공권, 숙소, 기차표, 입장권, 식당 예약을 모아 두면 여기에 표처럼 보여요</p>}
      <Sec tone="flight" title="항공" n={fl.length}>
        {fl.map((f) => (
          <FlightPass key={f.id} f={f} onOpen={() => openSheet({ kind: 'flight', tripId: t.id, id: f.id, data: { ...f } })} />
        ))}
      </Sec>
      <Sec tone="stay" title="숙소" n={sts.length}>
        {sts.map((s) => (
          <StayPass key={s.id} s={s} onOpen={() => openSheet({ kind: 'stay', tripId: t.id, id: s.id, data: { ...s } })} />
        ))}
      </Sec>
      {KINDS.map((k) => (
        <Sec key={k} tone={k} title={TICKET_INFO[k].label} n={tk(k).length}>
          {tk(k).map((x) => (
            <TicketPass key={x.id} k={x} onOpen={() => openSheet({ kind: 'ticket', tripId: t.id, id: x.id, data: { ...x } })} />
          ))}
        </Sec>
      ))}
    </>
  );
}
