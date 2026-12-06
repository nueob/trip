import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { dayColor } from '../../../constants';
import { Heart } from '../../../components/Heart';
import { stayFor } from '../../../lib/bookings';
import { dateOf, fmtD } from '../../../lib/date';
import { gLeg, gRoutes, km, legs } from '../../../lib/geo';
import { useUi } from '../../../store/uiStore';
import type { Place, Trip } from '../../../types';
import { PlaceRow } from './PlaceRow';

export function DaySection({ trip: t, i, items, containerId }: { trip: Trip; i: number; items: Place[]; containerId: string }) {
  const c = dayColor(i);
  const { legs: lg, total } = legs(items);
  const st = stayFor(t, i);
  const routes = gRoutes(items);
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
            <PlaceRow key={p.id} tripId={t.id} p={p} d={i} k={k} leg={lg[k]} legHref={k > 0 ? gLeg(items[k - 1], p) : ''} last={i === t.days.length - 1 && k === items.length - 1} first={i === 0 && k === 0} />
          ))}
        </SortableContext>
        {!items.length && <p className="nothing">아직 장소가 없어요</p>}
      </div>
      <div className="dfoot">
        <button onClick={() => openSheet({ kind: 'place', tripId: t.id, day: i, data: { cat: 'sight' } })}>+ 장소 추가</button>
        {routes.map((u, n) => (
          <a key={n} className="gmap" href={u} target="_blank" rel="noopener noreferrer">
            {routes.length > 1 ? `구글맵 동선 ${n + 1}/${routes.length}` : '구글맵으로 동선 보기'}
          </a>
        ))}
      </div>
    </section>
  );
}
