import { useNavigate } from 'react-router';
import { useTrips } from '../../../store/tripStore';
import { toast, useUi } from '../../../store/uiStore';

export function DeleteTripConfirm({ tripId }: { tripId: string }) {
  const t = useTrips((s) => s.trips[tripId]);
  const close = useUi((s) => s.closeSheet);
  const navigate = useNavigate();
  if (!t) return null;
  return (
    <div>
      <h3>‘{t.title || t.city || '여행'}’을 지울까요?</h3>
      <p className="hint">일정·예약·가계부가 모두 사라져요. 되돌릴 수 없어요.</p>
      <div className="actions" style={{ marginTop: 16 }}>
        <button className="ghost" onClick={close}>
          취소
        </button>
        <button
          className="danger"
          style={{ marginRight: 0 }}
          onClick={() => {
            close();
            navigate('/');
            useTrips.getState().remove(tripId);
            toast('여행을 지웠어요');
          }}
        >
          삭제
        </button>
      </div>
    </div>
  );
}
