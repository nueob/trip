import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { EmptyState } from '../../components/EmptyState';
import { Heart } from '../../components/Heart';
import { sampleTrip } from '../../data/sampleTrip';
import { dday } from '../../lib/date';
import { useTrips } from '../../store/tripStore';
import { toast, useUi } from '../../store/uiStore';
import type { Trip } from '../../types';
import { HomeHeader } from './HomeHeader';
import { TripCard } from './TripCard';
import './home.css';

export function HomePage() {
  const trips = useTrips((s) => s.trips);
  const ready = useTrips((s) => s.ready);
  const navigate = useNavigate();
  const openSheet = useUi((s) => s.openSheet);

  // 다가오는·진행 중인 여행은 위에 따로, 지난 여행은 연도별로 (최근이 위)
  const { soon, years } = useMemo(() => {
    const all = Object.values(trips).sort((a, b) => (b.start || '9999').localeCompare(a.start || '9999'));
    const soon: Trip[] = [];
    const years = new Map<string, Trip[]>();
    for (const t of all) {
      const d = dday(t);
      if (d !== '다녀옴') soon.push(t);
      else {
        const y = t.start.slice(0, 4);
        if (!years.has(y)) years.set(y, []);
        years.get(y)!.push(t);
      }
    }
    soon.reverse(); // 가까운 여행이 먼저
    return { soon, years: [...years.entries()] };
  }, [trips]);

  const makeSample = () => {
    const t = sampleTrip();
    useTrips.getState().put(t);
    navigate('/trip/' + t.id);
    toast('예시 여행을 만들었어요 · 자유롭게 고쳐 보세요');
  };
  const empty = ready && !soon.length && !years.length;

  return (
    <section className="home">
      <HomeHeader />
      <div className="wrap">
        {empty && (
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

        {ready && !empty && (
          <section className="group">
            <h2 className="gh">
              <Heart size={16} /> 다가오는 여행
            </h2>
            {soon.length ? (
              <div className="cards">
                {soon.map((t) => (
                  <TripCard key={t.id} trip={t} big />
                ))}
              </div>
            ) : (
              <button className="soon-empty stitched" onClick={() => openSheet({ kind: 'trip-new' })}>
                <b>다음 여행은 어디로 갈까요?</b>
                <span>눌러서 새 여행 만들기</span>
              </button>
            )}
          </section>
        )}

        {years.map(([y, list]) => (
          <section className="group" key={y}>
            <h2 className="gh">
              {y}
              <small>{list.length}개</small>
            </h2>
            <div className="cards">
              {list.map((t) => (
                <TripCard key={t.id} trip={t} />
              ))}
            </div>
          </section>
        ))}

        {ready && !empty && (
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
