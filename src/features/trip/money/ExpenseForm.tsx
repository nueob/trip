import type { FormEvent } from 'react';
import { ECATS, PAYS } from '../../../constants';
import { uid } from '../../../lib/id';
import { krw, toNum, won } from '../../../lib/money';
import { useTrips } from '../../../store/tripStore';
import { toast, useUi, type Draft } from '../../../store/uiStore';
import type { Expense, ExpenseCat, Trip } from '../../../types';
import { CurSelect } from '../book/CurSelect';
import { Actions } from '../book/FlightForm';

type D = Extract<Draft, { kind: 'exp' }>;

export function ExpenseForm({ draft: d, trip: t }: { draft: D; trip: Trip }) {
  const patch = useUi((s) => s.patchDraft);
  const close = useUi((s) => s.closeSheet);
  const e = d.data;
  const v = (k: keyof Expense) => String(e[k] ?? '');
  const bind = (k: keyof Expense) => ({ value: v(k), onChange: (ev: { target: { value: string } }) => patch({ [k]: ev.target.value }) });
  const amt = toNum(e.amount);
  const cur = v('cur') || t.cur;

  function submit(ev: FormEvent) {
    ev.preventDefault();
    if (!Number.isFinite(amt)) {
      toast('금액을 숫자로 넣어 주세요');
      return;
    }
    const it: Expense = {
      id: d.id || uid(),
      amount: amt,
      cur,
      cat: (v('cat') || 'food') as ExpenseCat,
      title: v('title').trim(),
      date: v('date'),
      pay: v('pay') || '카드',
      memo: v('memo').trim(),
    };
    if (e.ref) it.ref = e.ref;
    useTrips.getState().update(t.id, (x) => {
      const i = x.expenses.findIndex((q) => q.id === it.id);
      if (i >= 0) x.expenses[i] = it;
      else x.expenses.push(it);
    });
    close();
  }

  function del() {
    const id = d.id!;
    close();
    useTrips.getState().update(
      t.id,
      (x) => {
        x.expenses = x.expenses.filter((q) => q.id !== id);
      },
      '지출을 지웠어요',
    );
  }

  return (
    <form className="form" onSubmit={submit}>
      <h3>{d.id ? '지출 수정' : '지출 기록'}</h3>
      <div className="row2">
        <label>
          금액
          <input inputMode="decimal" {...bind('amount')} required placeholder="0" />
        </label>
        <CurSelect trip={t} first={t.cur} value={cur} onChange={(c) => patch({ cur: c })} />
      </div>
      {cur !== 'KRW' && Number.isFinite(amt) && (
        <p className="hint">{t.rate ? `≈ ${won(krw(t, { cur, amount: amt }))} (1 ${cur} = ${t.rate}원)` : '환율이 비어 있어 원화로 계산되지 않아요. 설정 탭에서 넣어 주세요.'}</p>
      )}
      <label>
        내용
        <input {...bind('title')} placeholder="이치란 라멘" />
      </label>
      <div className="row2">
        <label>
          분류
          <select {...bind('cat')}>
            {Object.entries(ECATS).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label>
          결제
          <select {...bind('pay')}>
            {PAYS.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        날짜
        <input type="date" {...bind('date')} />
      </label>
      <label>
        메모
        <input {...bind('memo')} />
      </label>
      {e.ref && <p className="hint">예약 탭의 항공권·숙소에서 자동으로 만든 기록이에요. 금액은 그쪽에서 고치면 같이 바뀌어요.</p>}
      <Actions isEdit={!!d.id} onDel={del} onClose={close} />
    </form>
  );
}
