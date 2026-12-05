import { useState } from 'react';
import { blank, norm } from '../../data/normalize';
import { uid } from '../../lib/id';
import { useTrips } from '../../store/tripStore';
import { toast } from '../../store/uiStore';

export function RestoreBackup() {
  const [raw, setRaw] = useState('');
  function restore() {
    try {
      const j = JSON.parse(raw.trim());
      if (!j || typeof j !== 'object' || !Array.isArray(j.days)) throw new Error('shape');
      const exists = j.id && useTrips.getState().trips[String(j.id)];
      const t = norm({ ...blank(), ...j, id: j.id && !exists ? String(j.id) : uid() });
      useTrips.getState().put(t);
      setRaw('');
      toast('‘' + (t.title || '여행') + '’을 되살렸어요');
    } catch {
      toast('JSON 형식이 올바르지 않아요');
    }
  }
  return (
    <div className="pcard stitched">
      <h3>백업 되살리기</h3>
      <p>여행 설정 탭에서 복사한 JSON을 붙여넣으세요. 같은 여행이 이미 있으면 사본으로 만들어요.</p>
      <textarea className="codebox" value={raw} onChange={(e) => setRaw(e.target.value)} aria-label="백업 JSON 붙여넣기" style={{ minHeight: 110, fontSize: 16 }} />
      <div className="btns" style={{ marginTop: 10 }}>
        <button className="ghost" onClick={restore} disabled={!raw.trim()}>
          되살리기
        </button>
      </div>
    </div>
  );
}
