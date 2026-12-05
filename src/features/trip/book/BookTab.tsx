import { useUi } from '../../../store/uiStore';
import type { Trip } from '../../../types';
import { FlightPass } from './FlightPass';
import { StayPass } from './StayPass';
import './book.css';

export function BookTab({ trip: t }: { trip: Trip }) {
  const openSheet = useUi((s) => s.openSheet);
  const fl = [...t.flights].sort((a, b) => (a.dep || '').localeCompare(b.dep || ''));
  const sts = [...t.stays].sort((a, b) => (a.checkin || '').localeCompare(b.checkin || ''));
  return (
    <>
      <div className="sec">
        <h3>항공</h3>
        <button className="ghost" onClick={() => openSheet({ kind: 'flight', tripId: t.id, data: { tob: true, cur: 'KRW' } })}>
          + 항공권
        </button>
      </div>
      {fl.length ? fl.map((f) => <FlightPass key={f.id} f={f} onOpen={() => openSheet({ kind: 'flight', tripId: t.id, id: f.id, data: { ...f } })} />) : <p className="nothing">등록된 항공권이 없어요</p>}
      <div className="sec">
        <h3>숙소</h3>
        <button className="ghost" onClick={() => openSheet({ kind: 'stay', tripId: t.id, data: { tob: true, cur: t.cur, checkin: t.start, checkout: t.end } })}>
          + 숙소
        </button>
      </div>
      {sts.length ? sts.map((s) => <StayPass key={s.id} s={s} onOpen={() => openSheet({ kind: 'stay', tripId: t.id, id: s.id, data: { ...s } })} />) : <p className="nothing">등록된 숙소가 없어요</p>}
    </>
  );
}
