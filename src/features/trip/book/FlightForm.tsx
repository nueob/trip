import type { FormEvent } from 'react';
import { linkExp } from '../../../lib/bookings';
import { uid } from '../../../lib/id';
import { useTrips } from '../../../store/tripStore';
import { useUi, type Draft } from '../../../store/uiStore';
import type { Flight, Trip } from '../../../types';
import { CurSelect } from './CurSelect';

type D = Extract<Draft, { kind: 'flight' }>;

export function FlightForm({ draft: d, trip: t }: { draft: D; trip: Trip }) {
  const patch = useUi((s) => s.patchDraft);
  const close = useUi((s) => s.closeSheet);
  const f = d.data;
  const v = (k: keyof Flight) => String(f[k] ?? '');
  const bind = (k: keyof Flight) => ({ value: v(k), onChange: (e: { target: { value: string } }) => patch({ [k]: e.target.value }) });

  function submit(e: FormEvent) {
    e.preventDefault();
    const it: Flight = {
      id: d.id || uid(),
      airline: v('airline').trim(),
      no: v('no').trim().toUpperCase(),
      from: v('from').trim().toUpperCase(),
      to: v('to').trim().toUpperCase(),
      dep: v('dep'),
      arr: v('arr'),
      pnr: v('pnr').trim(),
      seat: v('seat').trim(),
      price: v('price').trim(),
      cur: v('cur') || 'KRW',
      tob: f.tob !== false,
    };
    if (it.dep && it.arr && it.arr < it.dep) {
      useUi.getState().showToast('도착 일시가 출발보다 빨라요');
      return;
    }
    useTrips.getState().update(t.id, (x) => {
      const i = x.flights.findIndex((q) => q.id === it.id);
      if (i >= 0) x.flights[i] = it;
      else x.flights.push(it);
      linkExp(x, it, 'flight');
    });
    close();
  }

  function del() {
    const id = d.id!;
    close();
    useTrips.getState().update(
      t.id,
      (x) => {
        x.flights = x.flights.filter((q) => q.id !== id);
        x.expenses = x.expenses.filter((e) => e.ref !== id);
      },
      '예약을 지웠어요',
    );
  }

  return (
    <form className="form" onSubmit={submit}>
      <h3>{d.id ? '항공권 수정' : '항공권 추가'}</h3>
      <div className="row2">
        <label>
          출발 공항
          <input {...bind('from')} placeholder="ICN" required autoCapitalize="characters" />
        </label>
        <label>
          도착 공항
          <input {...bind('to')} placeholder="NRT" required autoCapitalize="characters" />
        </label>
      </div>
      <div className="row2">
        <label>
          항공사
          <input {...bind('airline')} placeholder="대한항공" />
        </label>
        <label>
          편명
          <input {...bind('no')} placeholder="KE703" autoCapitalize="characters" />
        </label>
      </div>
      <label>
        출발 일시
        <input type="datetime-local" {...bind('dep')} />
      </label>
      <label>
        도착 일시
        <input type="datetime-local" {...bind('arr')} />
      </label>
      <div className="row2">
        <label>
          예약번호
          <input {...bind('pnr')} autoCapitalize="characters" />
        </label>
        <label>
          좌석
          <input {...bind('seat')} />
        </label>
      </div>
      <div className="row2">
        <label>
          금액
          <input inputMode="decimal" {...bind('price')} />
        </label>
        <CurSelect trip={t} value={v('cur') || 'KRW'} onChange={(cur) => patch({ cur })} />
      </div>
      <label className="chk">
        <input type="checkbox" checked={f.tob !== false} onChange={(e) => patch({ tob: e.target.checked })} /> 가계부에 금액 반영
      </label>
      <Actions isEdit={!!d.id} onDel={del} onClose={close} />
    </form>
  );
}

export function Actions({ isEdit, onDel, onClose }: { isEdit: boolean; onDel: () => void; onClose: () => void }) {
  return (
    <div className="actions">
      {isEdit && (
        <button type="button" className="danger" onClick={onDel}>
          삭제
        </button>
      )}
      <button type="button" className="ghost" onClick={onClose}>
        취소
      </button>
      <button className="pri">저장</button>
    </div>
  );
}
