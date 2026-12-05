import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { Sheet } from './components/Sheet';
import { Toast } from './components/Toast';
import { HomePage } from './features/home/HomePage';
import { PrefsPage } from './features/prefs/PrefsPage';
import { usePrefs } from './store/prefsStore';
import { useTrips } from './store/tripStore';
import { SeasonFx } from './theme/SeasonFx';
import { useApplySeason, useCurrentSeason } from './theme/useSeason';

// 지도(Leaflet)가 든 여행 화면은 따로 불러온다
const TripPage = lazy(() => import('./features/trip/TripPage').then((m) => ({ default: m.TripPage })));

export default function App() {
  const season = useCurrentSeason();
  const fx = usePrefs((s) => s.fx);
  useApplySeason(season);
  useEffect(() => {
    void useTrips.getState().init();
  }, []);
  return (
    <>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/prefs" element={<PrefsPage />} />
          <Route path="/trip/:id/:tab?" element={<TripPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <SeasonFx season={season} on={fx} />
      <Sheet />
      <Toast />
    </>
  );
}
