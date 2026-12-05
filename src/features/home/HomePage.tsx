import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { EmptyState } from '../../components/EmptyState';
import { sampleTrip } from '../../data/sampleTrip';
import { useTrips } from '../../store/tripStore';
import { toast, useUi } from '../../store/uiStore';
import { HomeHeader } from './HomeHeader';
import { TripCard } from './TripCard';
import './home.css';

export function HomePage() {
  const trips = useTrips((s) => s.trips);
  const ready = useTrips((s) => s.ready);
  const navigate = useNavigate();
  const openSheet = useUi((s) => s.openSheet);
  // 최근 여행이 위로 (날짜 미정은 맨 위)
  const list = useMemo(
    () => Object.values(trips).sort((a, b) => (b.start || '9999').localeCompare(a.start || '9999')),
    [trips],
  );

  const makeSample = () => {
    const t = sampleTrip();
    useTrips.getState().put(t);
    navigate('/trip/' + t.id);
    toast('예시 여행을 만들었어요 · 자유롭게 고쳐 보세요');
  };

  return (
    <section>
      <HomeHeader />
      <div className="wrap">
        <div className="cards">
          {list.map((t) => (
            <TripCard key={t.id} trip={t} />
          ))}
          {ready && !list.length && (
            <EmptyState
              title="아직 여행이 없어요"
              actions={
                <>
                  <button className="pri" onClick={() => openSheet({ kind: 'trip-new' })}>
                    새 여행 만들기
                  </button>
                  <button className="ghost" onClick={makeSample}>
                    예시 여행 둘러보기
                  </button>
                </>
              }
            >
              새 여행을 만들어 동선을 짜 보세요.
            </EmptyState>
          )}
        </div>
        {ready && list.length > 0 && (
          <div className="home-foot">
            <button className="ghost" onClick={makeSample}>
              예시 여행 만들기
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
