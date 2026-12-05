import type { Trip } from '../../../types';

export function MoneyTab({ trip }: { trip: Trip }) {
  return <p className="nothing">{trip.title}</p>;
}
