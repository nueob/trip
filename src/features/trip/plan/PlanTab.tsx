import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { dayColor } from '../../../constants';
import { useTrips } from '../../../store/tripStore';
import { useUi } from '../../../store/uiStore';
import type { Place, Trip } from '../../../types';
import { DayChips } from './DayChips';
import { DaySection } from './DaySection';
import { GeoAllNotice } from './GeoAllNotice';
import { PlaceRowView } from './PlaceRow';
import './plan.css';

type Cols = Record<number, Place[]>;
const colId = (i: number) => 'day-' + i;

export function PlanTab({ trip: t }: { trip: Trip }) {
  const day = useUi((s) => s.day);
  const idx = day < 0 ? t.days.map((_, i) => i) : [day].filter((i) => i < t.days.length);

  // 드래그 중에는 일차별 목록 사본을 움직이고, 놓을 때 저장한다
  const [cols, setCols] = useState<Cols | null>(null);
  const [active, setActive] = useState<{ p: Place; d: number } | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const view: Cols = cols || Object.fromEntries(idx.map((i) => [i, t.days[i].items]));
  const findCol = (id: string | number): number | null => {
    const s = String(id);
    if (s.startsWith('day-')) return +s.slice(4);
    for (const i of idx) if (view[i]?.some((p) => p.id === s)) return i;
    return null;
  };

  function onStart(e: DragStartEvent) {
    const d = findCol(e.active.id);
    if (d === null) return;
    setCols(Object.fromEntries(idx.map((i) => [i, [...t.days[i].items]])));
    setActive({ p: t.days[d].items.find((p) => p.id === e.active.id)!, d });
  }

  function onOver(e: DragOverEvent) {
    if (!e.over || !cols) return;
    const from = findCol(e.active.id);
    const to = findCol(e.over.id);
    if (from === null || to === null || from === to) return;
    setCols((c) => {
      if (!c) return c;
      const src = [...c[from]];
      const dst = [...c[to]];
      const k = src.findIndex((p) => p.id === e.active.id);
      if (k < 0) return c;
      const [it] = src.splice(k, 1);
      const overK = dst.findIndex((p) => p.id === e.over!.id);
      dst.splice(overK < 0 ? dst.length : overK, 0, it);
      return { ...c, [from]: src, [to]: dst };
    });
  }

  function onEnd(e: DragEndEvent) {
    const c = cols;
    setCols(null);
    setActive(null);
    if (!c) return;
    const d = findCol(e.active.id);
    if (d !== null && e.over) {
      const list = [...c[d]];
      const a = list.findIndex((p) => p.id === e.active.id);
      const b = list.findIndex((p) => p.id === e.over!.id);
      if (a >= 0 && b >= 0 && a !== b) {
        const [it] = list.splice(a, 1);
        list.splice(b, 0, it);
        c[d] = list;
      }
    }
    const changed = idx.some((i) => c[i].map((p) => p.id).join() !== t.days[i].items.map((p) => p.id).join());
    if (!changed) return;
    useTrips.getState().update(t.id, (x) => {
      idx.forEach((i) => (x.days[i].items = c[i]));
    });
  }

  return (
    <>
      <DayChips trip={t} />
      <GeoAllNotice trip={t} />
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={onStart}
        onDragOver={onOver}
        onDragEnd={onEnd}
        onDragCancel={() => {
          setCols(null);
          setActive(null);
        }}
        accessibility={{
          screenReaderInstructions: { draggable: '스페이스로 집고, 화살표로 옮기고, 스페이스로 놓아요. Esc로 취소해요.' },
        }}
      >
        {idx.map((i) => (
          <DaySection key={i} trip={t} i={i} items={view[i]} containerId={colId(i)} />
        ))}
        <DragOverlay>
          {active && (
            <div className="item overlay" style={{ ['--c' as string]: dayColor(active.d) }}>
              <PlaceRowView p={active.p} no={0} />
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </>
  );
}
