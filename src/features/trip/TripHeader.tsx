import { Link } from 'react-router';
import { dday, fmtD } from '../../lib/date';
import type { Trip } from '../../types';

export function TripHeader({ trip: t }: { trip: Trip }) {
  const dd = dday(t);
  return (
    <div className="thead">
      <Link to="/" className="back" aria-label="여행 목록으로">
        ‹
      </Link>
      <div className="tt">
        <h2>{t.title || t.city || '여행'}</h2>
        <small>
          {t.start ? `${t.start.slice(0, 4)}. ${fmtD(t.start)} – ${fmtD(t.end)} · ` : ''}
          {t.days.length}일{t.city ? ' · ' + t.city : ''}
        </small>
      </div>
      {dd && <span className="dd">{dd}</span>}
    </div>
  );
}
