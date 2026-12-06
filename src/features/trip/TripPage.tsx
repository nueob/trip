import { useEffect } from 'react';
import { Navigate, useParams } from 'react-router';
import { useTrips } from '../../store/tripStore';
import { useUi } from '../../store/uiStore';
import { TripHeader } from './TripHeader';
import { TripTabs, type TabKey } from './TripTabs';
import { TripMap } from './map/TripMap';
import { PlanTab } from './plan/PlanTab';
import { BookTab } from './book/BookTab';
import { MoneyTab } from './money/MoneyTab';
import { ShopTab } from './shop/ShopTab';
import { SettingsTab } from './settings/SettingsTab';
import './trip.css';

const TABS: TabKey[] = ['plan', 'book', 'shop', 'money', 'set'];

export function TripPage() {
  const { id = '', tab: rawTab } = useParams();
  const trip = useTrips((s) => s.trips[id]);
  const ready = useTrips((s) => s.ready);
  const tab: TabKey = TABS.includes(rawTab as TabKey) ? (rawTab as TabKey) : 'plan';

  // 다른 여행을 열면 일차 선택과 찍기 모드를 초기화
  useEffect(() => {
    useUi.setState({ day: -1, picking: false });
    window.scrollTo(0, 0);
  }, [id]);
  const day = useUi((s) => s.day);
  useEffect(() => {
    if (trip && day >= trip.days.length) useUi.setState({ day: -1 });
  }, [trip, day]);

  if (!ready) return null;
  if (!trip) return <Navigate to="/" replace />;

  return (
    <section className="trip">
      <TripHeader trip={trip} />
      <TripMap trip={trip} />
      <TripTabs tripId={trip.id} tab={tab} />
      <div className="panel" role="tabpanel">
        {tab === 'plan' && <PlanTab trip={trip} />}
        {tab === 'book' && <BookTab trip={trip} />}
        {tab === 'shop' && <ShopTab trip={trip} />}
        {tab === 'money' && <MoneyTab trip={trip} />}
        {tab === 'set' && <SettingsTab trip={trip} />}
      </div>
    </section>
  );
}
