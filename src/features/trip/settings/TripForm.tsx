import type { FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { CURS } from '../../../constants';
import { blank } from '../../../data/normalize';
import { toNum } from '../../../lib/money';
import { useTrips } from '../../../store/tripStore';
import { toast, useUi } from '../../../store/uiStore';
import type { Trip } from '../../../types';

/** 새 여행(시트) / 여행 정보 수정(설정 탭) */
export function TripForm({ trip }: { trip?: Trip }) {
  const isNew = !trip;
  const t = trip || { title: '', city: '', start: '', end: '', cur: 'KRW', rate: 1, budget: 0, people: 1 };
  const navigate = useNavigate();
  const close = useUi((s) => s.closeSheet);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (fd.start && fd.end && fd.end < fd.start) {
      toast('오는 날이 가는 날보다 빨라요');
      return;
    }
    const rate = fd.cur === 'KRW' ? 1 : toNum(fd.rate) || 0;
    const patch = {
      title: fd.title.trim(),
      city: fd.city.trim(),
      start: fd.start,
      end: fd.end || fd.start,
      cur: fd.cur,
      rate,
      budget: toNum(fd.budget) || 0,
      people: Math.max(1, parseInt(fd.people) || 1),
    };
    if (isNew) {
      const nt = { ...blank(), ...patch };
      useTrips.getState().put(nt);
      close();
      navigate('/trip/' + nt.id);
    } else {
      useTrips.getState().update(trip.id, (x) => {
        Object.assign(x, patch);
      });
      toast(patch.cur !== 'KRW' && !rate ? '저장했어요 · 환율을 넣어야 원화 합계가 맞아요' : '저장했어요');
    }
  }

  return (
    <form className="form" onSubmit={submit} key={trip ? trip.id + trip.updated : 'new'}>
      {isNew ? <h3>새 여행</h3> : <h3 style={{ fontSize: 20 }}>여행 정보</h3>}
      <label>
        여행 이름
        <input name="title" defaultValue={t.title} placeholder="겨울 도쿄 먹방" required />
      </label>
      <label>
        도시·지역
        <input name="city" defaultValue={t.city} placeholder="도쿄" />
      </label>
      <div className="row2">
        <label>
          가는 날
          <input type="date" name="start" defaultValue={t.start} />
        </label>
        <label>
          오는 날
          <input type="date" name="end" defaultValue={t.end} />
        </label>
      </div>
      <div className="row2">
        <label>
          현지 통화
          <select name="cur" defaultValue={t.cur}>
            {CURS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          1 현지통화 = 원
          <input name="rate" inputMode="decimal" defaultValue={t.cur === 'KRW' ? 1 : t.rate || ''} placeholder="예: 9.1" />
        </label>
      </div>
      <div className="row2">
        <label>
          예산(원)
          <input name="budget" inputMode="numeric" defaultValue={t.budget || ''} placeholder="1500000" />
        </label>
        <label>
          인원
          <input name="people" type="number" min={1} defaultValue={t.people || 1} />
        </label>
      </div>
      <p className="hint">환율은 직접 입력한 값으로 계산해요. 날짜를 줄이면 넘치는 일차의 장소는 마지막 날로 옮겨져요.</p>
      <div className="actions">
        {isNew && (
          <button type="button" className="ghost" onClick={close}>
            취소
          </button>
        )}
        <button className="pri">{isNew ? '만들기' : '저장'}</button>
      </div>
    </form>
  );
}
