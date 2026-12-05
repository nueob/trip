import { useEffect, useRef, type ReactNode } from 'react';
import { useUi } from '../store/uiStore';
import { TripForm } from '../features/trip/settings/TripForm';
import { DeleteTripConfirm } from '../features/trip/settings/DeleteTripConfirm';
import './Sheet.css';

/** 아래에서 올라오는 시트 하나를 모든 폼이 같이 쓴다. 지도 찍기 중에는 숨겨 둔다 */
export function Sheet() {
  const draft = useUi((s) => s.draft);
  const picking = useUi((s) => s.picking);
  const close = useUi((s) => s.closeSheet);
  const boxRef = useRef<HTMLDivElement>(null);
  const open = !!draft && !picking;

  useEffect(() => {
    if (!open) return;
    document.body.classList.add('locked');
    const box = boxRef.current;
    if (box && matchMedia('(min-width:640px)').matches) box.querySelector<HTMLElement>('input,textarea')?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('locked');
      window.removeEventListener('keydown', onKey);
    };
  }, [open, close, draft?.kind]);

  if (!open) return null;
  let body: ReactNode = null;
  switch (draft.kind) {
    case 'trip-new':
      body = <TripForm />;
      break;
    case 'del-trip':
      body = <DeleteTripConfirm tripId={draft.tripId} />;
      break;
    default:
      body = <SheetForms />;
  }
  return (
    <div className="sheet" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="box" ref={boxRef} role="dialog" aria-modal="true">
        {body}
      </div>
    </div>
  );
}

// 일정·예약·가계부 폼은 각 단계에서 채운다
import { SheetForms } from './SheetForms';
