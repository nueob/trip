import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { Sheet } from './components/Sheet';
import { Toast } from './components/Toast';
import { HomePage } from './features/home/HomePage';
import { PrefsPage } from './features/prefs/PrefsPage';
import { ImportPage } from './features/import/ImportPage';
import { useTrips } from './store/tripStore';
import { useApplySeason, useCurrentSeason } from './theme/useSeason';
import { useApplyText } from './theme/useText';

// 지도(Leaflet)가 든 여행 화면은 따로 불러온다
const TripPage = lazy(() => import('./features/trip/TripPage').then((m) => ({ default: m.TripPage })));

export default function App() {
  const season = useCurrentSeason();
  useApplySeason(season);
  useApplyText();
  useEffect(() => {
    void useTrips.getState().init();
  }, []);
  return (
    <>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/prefs" element={<PrefsPage />} />
          <Route path="/import" element={<ImportPage />} />
          <Route path="/trip/:id/:tab?" element={<TripPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <Sheet />
      <Toast />
    </>
  );
}
