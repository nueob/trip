import { useRef, useState } from 'react';
import { toast } from '../../../store/uiStore';
import type { Trip } from '../../../types';

export function BackupCard({ trip: t, onDelete }: { trip: Trip; onDelete: () => void }) {
  const [out, setOut] = useState('');
  const ref = useRef<HTMLTextAreaElement>(null);
  async function copy() {
    const s = JSON.stringify(t);
    setOut(s);
    try {
      await navigator.clipboard.writeText(s);
      toast('JSON을 복사했어요');
    } catch {
      setTimeout(() => ref.current?.select(), 0);
      toast('아래 내용을 길게 눌러 복사하세요');
    }
  }
  return (
    <div className="sum stitched">
      <b>백업</b>
      <p className="hint">여행 전체를 JSON으로 복사해 두었다가, 앱 설정의 ‘백업 되살리기’에 붙여넣으면 되살릴 수 있어요.</p>
      <div className="btns" style={{ marginTop: 10 }}>
        <button className="ghost" onClick={copy}>
          JSON 복사
        </button>
        <button className="danger" onClick={onDelete}>
          여행 삭제
        </button>
      </div>
      {out && <textarea ref={ref} className="codebox" readOnly value={out} aria-label="백업 JSON" />}
    </div>
  );
}
