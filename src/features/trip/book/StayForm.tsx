import type { FormEvent } from 'react';
import { LocationField } from '../../../components/LocationField';
import { linkExp } from '../../../lib/bookings';
import { syncPlan, unplan } from '../../../lib/planSync';
import { nn } from '../../../lib/geo';
import { uid } from '../../../lib/id';
import { useTrips } from '../../../store/tripStore';
import { toast, useUi, type Draft } from '../../../store/uiStore';
import type { Stay, Trip } from '../../../types';
import { CurSelect } from './CurSelect';
import { Actions } from './FlightForm';

type D = Extract<Draft, { kind: 'stay' }>;

export function StayForm({ draft: d, trip: t }: { draft: D; trip: Trip }) {
  const patch = useUi((s) => s.patchDraft);
  const close = useUi((s) => s.closeSheet);
  const s = d.data;
  const v = (k: keyof Stay) => String(s[k] ?? '');
  const bind = (k: keyof Stay) => ({ value: v(k), onChange: (e: { target: { value: string } }) => patch({ [k]: e.target.value }) });

  function submit(e: FormEvent) {
    e.preventDefault();
    const it: Stay = {
      id: d.id || uid(),
      name: v('name').trim(),
      checkin: v('checkin'),
      checkout: v('checkout'),
      addr: v('addr').trim(),
      conf: v('conf').trim(),
      price: v('price').trim(),
      cur: v('cur') || 'KRW',
      tob: s.tob !== false,
      inPlan: s.inPlan !== false,
      lat: nn(s.lat),
      lng: nn(s.lng),
    };
    if (it.checkin && it.checkout && it.checkout <= it.checkin) {
      toast('체크아웃이 체크인보다 늦어야 해요');
      return;
    }
    useTrips.getState().update(t.id, (x) => {
      const i = x.stays.findIndex((q) => q.id === it.id);
      if (i >= 0) x.stays[i] = it;
      else x.stays.push(it);
      linkExp(x, it, 'stay');
      syncPlan(x, it, 'stay');
    });
    close();
  }

  function del() {
    const id = d.id!;
    close();
    useTrips.getState().update(
      t.id,
      (x) => {
        x.stays = x.stays.filter((q) => q.id !== id);
        unplan(x, id);
        x.expenses = x.expenses.filter((e) => e.ref !== id);
      },
      '예약을 지웠어요',
    );
  }

  return (
    <form className="form" onSubmit={submit}>
      <h3>{d.id ? '숙소 수정' : '숙소 추가'}</h3>
      <label>
        숙소 이름
        <input {...bind('name')} required placeholder="호텔 그레이서리 신주쿠" />
      </label>
      <div className="row2">
        <label>
          체크인
          <input type="date" {...bind('checkin')} />
        </label>
        <label>
          체크아웃
          <input type="date" {...bind('checkout')} />
        </label>
      </div>
      <label>
        주소
        <input {...bind('addr')} />
      </label>
      <LocationField lat={s.lat} lng={s.lng} name={s.name} addr={s.addr} city={t.city} />
      <div className="row2">
        <label>
          예약번호
          <input {...bind('conf')} />
        </label>
        <label>
          금액
          <input inputMode="decimal" {...bind('price')} />
        </label>
      </div>
      <div className="row2">
        <CurSelect trip={t} value={v('cur') || 'KRW'} onChange={(cur) => patch({ cur })} />
        <label className="chk" style={{ alignSelf: 'end' }}>
          <input type="checkbox" checked={s.tob !== false} onChange={(e) => patch({ tob: e.target.checked })} /> 가계부 반영
        </label>
      </div>
      <label className="chk">
        <input type="checkbox" checked={s.inPlan !== false} onChange={(e) => patch({ inPlan: e.target.checked })} /> 일정에 체크인·체크아웃 자동으로 넣기
      </label>
      <Actions isEdit={!!d.id} onDel={del} onClose={close} />
    </form>
  );
}
