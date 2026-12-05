import { Link } from 'react-router';
import { dayColor } from '../../constants';
import { dday, fmtRange } from '../../lib/date';
import { totalKrw, won } from '../../lib/money';
import { placeCount } from '../../lib/plan';
import type { Trip } from '../../types';

export function TripCard({ trip: t }: { trip: Trip }) {
  const n = placeCount(t);
  const sp = totalKrw(t);
  const dd = dday(t);
  return (
    <Link className={'tcard stitched' + (dd === '다녀옴' ? ' past' : '')} to={'/trip/' + t.id}>
      {dd && <span className="dd">{dd}</span>}
      <span className="city">{t.city || t.title || '여행'}</span>
      <b>{t.title}</b>
      <span className="sub">
        {fmtRange(t.start, t.end)} · {t.days.length}일 · 장소 {n}곳{sp ? ' · ' + won(sp) : ''}
      </span>
      <span className="stripe" aria-hidden="true">
        {t.days.map((_, i) => (
          <i key={i} style={{ background: dayColor(i) }} />
        ))}
      </span>
    </Link>
  );
}
