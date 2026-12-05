import { useUi } from '../store/uiStore';
import './Toast.css';

export function Toast() {
  const t = useUi((s) => s.toast);
  if (!t) return null;
  return (
    <div className="toast" role="status" aria-live="polite" key={t.key}>
      <span>{t.msg}</span>
      {t.undo && (
        <button type="button" onClick={t.undo}>
          되돌리기
        </button>
      )}
    </div>
  );
}
