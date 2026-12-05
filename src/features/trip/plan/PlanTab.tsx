import type { Trip } from '../../../types';

export function PlanTab({ trip }: { trip: Trip }) {
  return <p className="nothing">{trip.title}</p>;
}
