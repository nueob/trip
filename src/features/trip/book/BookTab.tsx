import type { Trip } from '../../../types';

export function BookTab({ trip }: { trip: Trip }) {
  return <p className="nothing">{trip.title}</p>;
}
