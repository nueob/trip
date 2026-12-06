import { Link } from 'react-router';
import { Cover } from '../../components/Cover';
import { dday, fmtD } from '../../lib/date';
import { placeCount } from '../../lib/plan';
import { useUi } from '../../store/uiStore';
import type { Trip } from '../../types';

const Snow = () => (
  <svg className="flake" viewBox="0 0 40 40" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none">
      <path d="M20 3v34M5.3 11.5l29.4 17M5.3 28.5l29.4-17" />
      <path d="m15 6 5 4 5-4M15 34l5-4 5 4M4 17l6 1-1 6M36 23l-6-1 1-6M4 23l6-1-1-6M36 17l-6 1 1 6" />
    </g>
  </svg>
);

/** 탑승권 모양 카드. 다가오는 여행이 있으면 그 여행, 없으면 새 여행 권유 */
export function NextTrip({ trip }: { trip?: Trip }) {
  const openSheet = useUi((s) => s.openSheet);
  if (!trip)
    return (
      <button className="pass invite" onClick={() => openSheet({ kind: 'trip-new' })}>
        <span className="pmain">
          <Snow />
          <span className="plabel">NEXT TRIP</span>
          <b className="pq">다음 여행,
            <br />
            어디로 떠나세요?</b>
          <span className="psub">가고 싶은 도시를 정하면 일정표를 같이 짜 드려요</span>
        </span>
        <span className="pstub">
          <span className="plane" aria-hidden="true">✈</span>
          <span>새 여행</span>
        </span>
      </button>
    );
  const dd = dday(trip);
  return (
    <Link className="pass" to={'/trip/' + trip.id}>
      <span className="pmain">
        <Snow />
        <span className="plabel">NEXT TRIP</span>
        <span className="prow">
          <Cover trip={trip} className="pcover" />
          <span>
            <b className="pcity">{trip.city || trip.title || '여행'}</b>
            <span className="psub">
              {trip.start ? `${fmtD(trip.start)} – ${fmtD(trip.end || trip.start)}` : '날짜 미정'} · {trip.days.length}일 · 장소 {placeCount(trip)}곳
            </span>
          </span>
        </span>
      </span>
      <span className="pstub">
        <b className="pdd">{dd || '—'}</b>
        <span>일정 보기</span>
      </span>
    </Link>
  );
}
