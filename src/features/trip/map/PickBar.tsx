import { useEffect } from 'react';
import { useUi } from '../../../store/uiStore';

export function PickBar() {
  const endPick = useUi((s) => s.endPick);
  useEffect(() => {
    if (!matchMedia('(min-width:900px)').matches) window.scrollTo({ top: 0, behavior: 'smooth' });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && endPick();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [endPick]);
  return (
    <div className="pickbar" role="status">
      지도를 눌러 위치를 고르세요
      <button type="button" onClick={() => endPick()}>
        취소
      </button>
    </div>
  );
}
