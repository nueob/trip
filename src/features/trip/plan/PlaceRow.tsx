import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { CATS } from '../../../constants';
import { hasLL, km } from '../../../lib/geo';
import { moveStep } from '../../../lib/plan';
import { useTrips } from '../../../store/tripStore';
import { useUi } from '../../../store/uiStore';
import type { Place } from '../../../types';

export function PlaceRowView({ p, no }: { p: Place; no: number }) {
  return (
    <>
      {no > 0 && <span className="no">{no}</span>}
      <span className="it-text">
        <b>{p.name}</b>
        <span className="meta">
          {p.time ? p.time + ' · ' : ''}
          {CATS[p.cat] || '기타'}
          {p.ref && <span className="reftag">예약</span>}
          {p.cash && <span className="reftag cashtag">💵 현금 필요</span>}
          {p.rating ? (
            <span className="rate">
              {' · '}★ {p.rating.toFixed(1)}
              {p.ratingN ? ` (${p.ratingN.toLocaleString()})` : ''}
            </span>
          ) : null}
          {!hasLL(p) && (
            <>
              {' · '}
              <em>위치 없음</em>
            </>
          )}
        </span>
        {p.memo && <span className="memo">{p.memo}</span>}
      </span>
    </>
  );
}

export function PlaceRow({
  tripId,
  p,
  d,
  k,
  leg,
  legHref = '',
  first,
  last,
}: {
  tripId: string;
  p: Place;
  d: number;
  k: number;
  leg: number | null;
  legHref?: string;
  first: boolean;
  last: boolean;
}) {
  const openSheet = useUi((s) => s.openSheet);
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: p.id });
  const move = (dir: -1 | 1) => useTrips.getState().update(tripId, (x) => moveStep(x.days, d, k, dir));

  return (
    <div ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={isDragging ? 'dragging' : undefined}>
      {leg !== null && (
        <div className="leg">
          직선 {km(leg)}
          {legHref && (
            <a href={legHref} target="_blank" rel="noopener noreferrer" aria-label={`${p.name}까지 대중교통 길찾기 (구글맵)`}>
              길찾기 ›
            </a>
          )}
        </div>
      )}
      <div className="item">
        <span className="no">{k + 1}</span>
        <button className="it-main" onClick={() => openSheet({ kind: 'place', tripId, id: p.id, day: d, from: d, data: { ...p } })}>
          <PlaceRowView p={p} no={0} />
        </button>
        <button ref={setActivatorNodeRef} className="grip" aria-label={`${p.name} 끌어서 옮기기`} {...attributes} {...listeners}>
          <svg viewBox="0 0 10 16" width="10" height="16" aria-hidden="true">
            {[3, 8, 13].map((y) => (
              <g key={y}>
                <circle cx="2.5" cy={y} r="1.5" />
                <circle cx="7.5" cy={y} r="1.5" />
              </g>
            ))}
          </svg>
        </button>
        <div className="mv">
          <button onClick={() => move(-1)} disabled={first} aria-label={k === 0 ? '이전 일차로' : '위로'}>
            ▲
          </button>
          <button onClick={() => move(1)} disabled={last} aria-label="아래로">
            ▼
          </button>
        </div>
      </div>
    </div>
  );
}
