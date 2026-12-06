import { useState } from 'react';
import { mergePack, parsePack } from '../../../lib/importBookings';
import { keepPhoto } from '../../../lib/cover';
import { useTrips } from '../../../store/tripStore';
import { toast } from '../../../store/uiStore';
import type { Trip } from '../../../types';

/** 받은 예약 묶음(JSON)을 붙여넣으면 이 여행의 예약·일정·가계부에 합친다 */
export function ImportCard({ trip: t }: { trip: Trip }) {
  const [raw, setRaw] = useState('');
  const [busy, setBusy] = useState(false);
  async function run() {
    const p = parsePack(raw);
    if (!p) return toast('내용을 읽지 못했어요. 받은 글을 통째로 붙여넣어 주세요');
    // 쇼핑 사진 주소는 가능하면 받아서 앱 안에 저장 (여행 중 인터넷 없어도 보이게)
    setBusy(true);
    for (const s of p.shopping || []) if (Array.isArray(s.photos)) s.photos = await Promise.all(s.photos.map((u) => (typeof u === 'string' ? keepPhoto(u) : u)));
    setBusy(false);
    let r = { added: 0, updated: 0 };
    useTrips.getState().update(t.id, (x) => {
      r = mergePack(x, p);
    });
    setRaw('');
    toast(`${r.added}개를 넣었어요${r.updated ? `, ${r.updated}개는 고쳤어요` : ''}`);
  }
  return (
    <div className="sum stitched">
      <b>붙여넣기로 추가</b>
      <p className="hint">Claude가 정리해 준 글을 붙여넣으면 예약·일정·쇼핑·가계부에 한 번에 들어가요. 같은 항목은 새로 만들지 않고 고쳐요.</p>
      <textarea className="codebox" value={raw} onChange={(e) => setRaw(e.target.value)} aria-label="예약 붙여넣기" style={{ minHeight: 90, fontSize: 16 }} />
      <div className="btns" style={{ marginTop: 10 }}>
        <button className="pri" onClick={run} disabled={!raw.trim() || busy}>
          {busy ? '사진 받는 중…' : '예약 넣기'}
        </button>
      </div>
    </div>
  );
}
