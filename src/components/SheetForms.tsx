import { useTrips } from '../store/tripStore';
import { useUi } from '../store/uiStore';
import { PlaceForm } from '../features/trip/plan/PlaceForm';

/** 여행 안의 폼(장소·항공·숙소·지출) */
export function SheetForms() {
  const d = useUi((s) => s.draft);
  const trip = useTrips((s) => (d && 'tripId' in d ? s.trips[d.tripId] : undefined));
  if (!d || !trip) return null;
  switch (d.kind) {
    case 'place':
      return <PlaceForm draft={d} trip={trip} />;
    default:
      return null;
  }
}
