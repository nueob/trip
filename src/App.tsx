import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { Sheet } from './components/Sheet';
import { Toast } from './components/Toast';
import { HomePage } from './features/home/HomePage';
import { TripPage } from './features/trip/TripPage';
import { useTrips } from './store/tripStore';
import { useApplySeason, useCurrentSeason } from './theme/useSeason';

export default function App() {
  const season = useCurrentSeason();
  useApplySeason(season);
  useEffect(() => {
    void useTrips.getState().init();
  }, []);
  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/trip/:id/:tab?" element={<TripPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Sheet />
      <Toast />
    </>
  );
}
