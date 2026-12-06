import type { FormEvent } from 'react';
import { LocationField } from '../../../components/LocationField';
import { linkExp, TICKET_INFO } from '../../../lib/bookings';
import { nn } from '../../../lib/geo';
import { syncPlan, unplan } from '../../../lib/planSync';
import { uid } from '../../../lib/id';
import { useTrips } from '../../../store/tripStore';
import { toast, useUi, type Draft } from '../../../store/uiStore';
import type { Ticket, TicketKind, Trip } from '../../../types';
import { CurSelect } from './CurSelect';
import { Actions } from './FlightForm';

type D = Extract<Draft, { kind: 'ticket' }>;

const PH: Record<TicketKind, { title: string; addr: string }> = {
  train: { title: '신칸센 노조미 21호', addr: '' },
  attraction: { title: '유니버설 스튜디오 재팬', addr: '오사카시 고노하나구' },
  restaurant: { title: '이치란 도톤보리점', addr: '오사카시 주오구 도톤보리' },
};

/** 기차·입장권·식당 예약 폼 (종류에 맞는 칸만 보인다) */
export function TicketForm({ draft: d, trip: t }: { draft: D; trip: Trip }) {
  const patch = useUi((s) => s.patchDraft);
  const close = useUi((s) => s.closeSheet);
  const k = d.data;
  const kind: TicketKind = k.kind || 'attraction';
  const v = (f: keyof Ticket) => String(k[f] ?? '');
  const bind = (f: keyof Ticket) => ({ value: v(f), onChange: (e: { target: { value: string } }) => patch({ [f]: e.target.value }) });
  const info = TICKET_INFO[kind];
  const train = kind === 'train';

  function submit(e: FormEvent) {
    e.preventDefault();
    if (train ? !v('from').trim() && !v('to').trim() && !v('title').trim() : !v('title').trim()) return toast(train ? '출발역·도착역을 적어 주세요' : '이름을 적어 주세요');
    const it: Ticket = {
      id: d.id || uid(),
      kind,
      title: v('title').trim(),
      from: v('from').trim(),
      to: v('to').trim(),
      date: v('date'),
      time: v('time'),
      endTime: train ? v('endTime') : '',
      people: Math.max(1, Math.floor(+v('people') || 1)),
      seat: v('seat').trim(),
      code: v('code').trim(),
      addr: train ? '' : v('addr').trim(),
      price: v('price').trim(),
      cur: v('cur') || t.cur,
      tob: k.tob !== false,
      inPlan: k.inPlan !== false,
      memo: v('memo').trim(),
      lat: nn(k.lat),
      lng: nn(k.lng),
      lat2: train ? nn(k.lat2) : null,
      lng2: train ? nn(k.lng2) : null,
    };
    let added = 0;
    useTrips.getState().update(t.id, (x) => {
      const i = x.tickets.findIndex((q) => q.id === it.id);
      if (i >= 0) x.tickets[i] = it;
      else x.tickets.push(it);
      linkExp(x, it, 'ticket');
      added = syncPlan(x, it, 'ticket');
    });
    close();
    if (it.inPlan && !added) toast(it.date ? '여행 날짜 밖이라 일정에는 넣지 않았어요' : '날짜를 넣으면 일정에 자동으로 들어가요');
  }

  function del() {
    const id = d.id!;
    close();
    useTrips.getState().update(
      t.id,
      (x) => {
        x.tickets = x.tickets.filter((q) => q.id !== id);
        unplan(x, id);
        x.expenses = x.expenses.filter((e) => e.ref !== id);
      },
      '예약을 지웠어요',
    );
  }

  return (
    <form className="form" onSubmit={submit}>
      <h3>
        {info.label} {d.id ? '수정' : '추가'}
      </h3>
      {train ? (
        <>
          <div className="row2">
            <label>
              출발역
              <input {...bind('from')} placeholder="신오사카" />
            </label>
            <label>
              도착역
              <input {...bind('to')} placeholder="도쿄" />
            </label>
          </div>
          <label>
            열차 (이름·편명)
            <input {...bind('title')} placeholder={PH.train.title} />
          </label>
        </>
      ) : (
        <label>
          {kind === 'restaurant' ? '식당 이름' : '이름'}
          <input {...bind('title')} required placeholder={PH[kind].title} />
        </label>
      )}
      <label>
        날짜
        <input type="date" {...bind('date')} />
      </label>
      <div className="row2">
        <label>
          {train ? '출발 시각' : kind === 'restaurant' ? '예약 시간' : '입장 시간'}
          <input type="time" {...bind('time')} />
        </label>
        {train ? (
          <label>
            도착 시각
            <input type="time" {...bind('endTime')} />
          </label>
        ) : (
          <label>
            인원
            <input inputMode="numeric" {...bind('people')} placeholder="1" />
          </label>
        )}
      </div>
      <div className="row2">
        <label>
          {train ? '좌석 (호차·좌석)' : '좌석·구역'}
          <input {...bind('seat')} placeholder={train ? '7호차 12A' : ''} />
        </label>
        <label>
          예약번호
          <input {...bind('code')} />
        </label>
      </div>
      {!train && (
        <label>
          주소
          <input {...bind('addr')} placeholder={PH[kind].addr} />
        </label>
      )}
      {train ? (
        <>
          <LocationField lat={k.lat} lng={k.lng} name={v('from') && /역$/.test(v('from')) ? v('from') : v('from') ? v('from') + '역' : ''} city={t.city} label="출발역 위치" />
          <LocationField lat={k.lat2} lng={k.lng2} name={v('to') && /역$/.test(v('to')) ? v('to') : v('to') ? v('to') + '역' : ''} city={t.city} label="도착역 위치" suffix="2" />
        </>
      ) : (
        <LocationField lat={k.lat} lng={k.lng} name={v('title')} addr={v('addr')} city={t.city} />
      )}
      {train && (
        <label>
          인원
          <input inputMode="numeric" {...bind('people')} placeholder="1" />
        </label>
      )}
      <div className="row2">
        <label>
          {kind === 'restaurant' ? '예약금·금액' : '금액'}
          <input inputMode="decimal" {...bind('price')} />
        </label>
        <CurSelect trip={t} first={t.cur} value={v('cur') || t.cur} onChange={(cur) => patch({ cur })} />
      </div>
      <label className="chk">
        <input type="checkbox" checked={k.tob !== false} onChange={(e) => patch({ tob: e.target.checked })} /> 가계부에 금액 반영
      </label>
      <label className="chk">
        <input type="checkbox" checked={k.inPlan !== false} onChange={(e) => patch({ inPlan: e.target.checked })} /> 일정에 {train ? '출발·도착' : '시간 맞춰'} 자동으로 넣기
      </label>
      <label>
        메모
        <input {...bind('memo')} placeholder={kind === 'restaurant' ? '창가 자리, 코스 이름 등' : ''} />
      </label>
      <Actions isEdit={!!d.id} onDel={del} onClose={close} />
    </form>
  );
}
