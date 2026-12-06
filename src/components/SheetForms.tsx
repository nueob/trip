import { useTrips } from '../store/tripStore';
import { useUi } from '../store/uiStore';
import { PlaceForm } from '../features/trip/plan/PlaceForm';
import { FlightForm } from '../features/trip/book/FlightForm';
import { StayForm } from '../features/trip/book/StayForm';
import { ExpenseForm } from '../features/trip/money/ExpenseForm';
import { TicketForm } from '../features/trip/book/TicketForm';
import { ShopForm } from '../features/trip/shop/ShopForm';

/** 여행 안의 폼(장소·항공·숙소·지출) */
export function SheetForms() {
  const d = useUi((s) => s.draft);
  const trip = useTrips((s) => (d && 'tripId' in d ? s.trips[d.tripId] : undefined));
  if (!d || !trip) return null;
  switch (d.kind) {
    case 'place':
      return <PlaceForm draft={d} trip={trip} />;
    case 'flight':
      return <FlightForm draft={d} trip={trip} />;
    case 'stay':
      return <StayForm draft={d} trip={trip} />;
    case 'exp':
      return <ExpenseForm draft={d} trip={trip} />;
    case 'ticket':
      return <TicketForm draft={d} trip={trip} />;
    case 'shop':
      return <ShopForm draft={d} trip={trip} />;
    default:
      return null;
  }
}
