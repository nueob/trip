import { Link } from 'react-router';
import { Cover } from '../../components/Cover';
import { dayColor } from '../../constants';
import { dday, fmtD } from '../../lib/date';
import { totalKrw, won } from '../../lib/money';
import { placeCount } from '../../lib/plan';
import type { Trip } from '../../types';

export function TripCard({ trip: t, big = false }: { trip: Trip; big?: boolean }) {
  const n = placeCount(t);
  const sp = totalKrw(t);
  const dd = dday(t);
  const y1 = t.start.slice(0, 4);
  const y2 = (t.end || t.start).slice(0, 4);
  return (
    <Link className={'tcard stitched' + (big ? ' big' : '') + (dd === '다녀옴' ? ' past' : '')} to={'/trip/' + t.id}>
      <span className="stripe" aria-hidden="true">
        {t.days.map((_, i) => (
          <i key={i} style={{ background: dayColor(i) }} />
        ))}
      </span>
      <span className="row1">
        <Cover trip={t} className="tthumb" />
        <span className="city">{t.city || t.title || '여행'}</span>
        {dd && dd !== '다녀옴' && <span className="dd">{dd}</span>}
      </span>
      {t.title && t.title !== t.city && <b className="ttl">{t.title}</b>}
      <span className="when">
        {t.start ? `${y1}. ${fmtD(t.start)} – ${y2 !== y1 ? y2 + '. ' : ''}${fmtD(t.end || t.start)}` : '날짜 미정'}
      </span>
      <span className="chips2">
        <span>{t.days.length}일</span>
        <span>장소 {n}곳</span>
        {t.flights.length > 0 && <span>항공 {t.flights.length}</span>}
        {sp > 0 && <span>{won(sp)}</span>}
      </span>
    </Link>
  );
}
