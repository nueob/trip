import { useState } from 'react';
import { mergePack, parsePack } from '../../../lib/importBookings';
import { useTrips } from '../../../store/tripStore';
import { toast } from '../../../store/uiStore';
import type { Trip } from '../../../types';

/** 받은 예약 묶음(JSON)을 붙여넣으면 이 여행의 예약·일정·가계부에 합친다 */
export function ImportCard({ trip: t }: { trip: Trip }) {
  const [raw, setRaw] = useState('');
  function run() {
    const p = parsePack(raw);
    if (!p) return toast('예약 내용을 읽지 못했어요. 받은 글을 통째로 붙여넣어 주세요');
    let r = { added: 0, updated: 0 };
    useTrips.getState().update(t.id, (x) => {
      r = mergePack(x, p);
    });
    setRaw('');
    toast(`예약 ${r.added}개를 넣었어요${r.updated ? `, ${r.updated}개는 고쳤어요` : ''}`);
  }
  return (
    <div className="sum stitched">
      <b>예약 붙여넣기</b>
      <p className="hint">Claude가 정리해 준 예약 글을 붙여넣으면 예약 탭·일정·가계부에 한 번에 들어가요. 같은 예약은 새로 만들지 않고 고쳐요.</p>
      <textarea className="codebox" value={raw} onChange={(e) => setRaw(e.target.value)} aria-label="예약 붙여넣기" style={{ minHeight: 90, fontSize: 16 }} />
      <div className="btns" style={{ marginTop: 10 }}>
        <button className="pri" onClick={run} disabled={!raw.trim()}>
          예약 넣기
        </button>
      </div>
    </div>
  );
}
