import { coverOf } from '../lib/cover';
import type { Trip } from '../types';

/** 동그란(또는 둥근) 대표 사진. 사진이 없으면 겨울 그라데이션 + 첫 글자 */
export function Cover({ trip, className = '' }: { trip: Trip; className?: string }) {
  const src = coverOf(trip);
  const name = (trip.city || trip.title || '여행').split(/[,·/&]/)[0].trim();
  return (
    <span className={'cover ' + className}>
      {src ? <img src={src} alt="" loading="lazy" decoding="async" /> : <b aria-hidden="true">{name.slice(0, 1)}</b>}
    </span>
  );
}
