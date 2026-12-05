import type { Trip } from '../../../types';

export function SettingsTab({ trip }: { trip: Trip }) {
  return <p className="nothing">{trip.title}</p>;
}
