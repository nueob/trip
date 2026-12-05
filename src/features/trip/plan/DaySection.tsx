import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { dayColor } from '../../../constants';
import { Heart } from '../../../components/Heart';
import { stayFor } from '../../../lib/bookings';
import { dateOf, fmtD } from '../../../lib/date';
import { gRoute, km, legs } from '../../../lib/geo';
import { useUi } from '../../../store/uiStore';
import type { Place, Trip } from '../../../types';
import { PlaceRow } from './PlaceRow';

export function DaySection({ trip: t, i, items, containerId }: { trip: Trip; i: number; items: Place[]; containerId: string }) {
  const c = dayColor(i);
  const { legs: lg, total } = legs(items);
  const st = stayFor(t, i);
  const route = gRoute(items);
  const openSheet = useUi((s) => s.openSheet);
  const { setNodeRef, isOver } = useDroppable({ id: containerId });

  return (
    <section className="day stitched" style={{ ['--c' as string]: c }} aria-label={`${i + 1}일차`}>
      <div className="dh">
        <h3>
          <Heart color={c} size={16} />
          {i + 1}일차
        </h3>
        <small>{fmtD(dateOf(t, i))}</small>
        <span className="stat">
          {items.length}곳{total ? ' · 이동 ' + km(total) : ''}
        </span>
      </div>
      {st && <p className="stayline">숙소 · {st.name}</p>}
      <div ref={setNodeRef} className={'items' + (isOver && !items.length ? ' over' : '')}>
        <SortableContext id={containerId} items={items.map((p) => p.id)} strategy={verticalListSortingStrategy}>
          {items.map((p, k) => (
            <PlaceRow key={p.id} tripId={t.id} p={p} d={i} k={k} leg={lg[k]} last={i === t.days.length - 1 && k === items.length - 1} first={i === 0 && k === 0} />
          ))}
        </SortableContext>
        {!items.length && <p className="nothing">아직 장소가 없어요</p>}
      </div>
      <div className="dfoot">
        <button onClick={() => openSheet({ kind: 'place', tripId: t.id, day: i, data: { cat: 'sight' } })}>+ 장소 추가</button>
        {route && (
          <a href={route} target="_blank" rel="noopener noreferrer">
            구글맵 동선
          </a>
        )}
      </div>
    </section>
  );
}
