import { Link } from 'react-router';
import { Hill, SeasonDeco } from '../../theme/SeasonScene';
import { useTrips } from '../../store/tripStore';
import { useUi } from '../../store/uiStore';

export function HomeHeader() {
  const saveMsg = useTrips((s) => s.saveMsg);
  const openSheet = useUi((s) => s.openSheet);
  return (
    <header className="top">
      <SeasonDeco />
      <div className="in">
        <div className="txt">
          <h1>
            포근한
            <br />
            여행 수첩
          </h1>
          <p>지도 위에 일차별 동선을 짜고, 예약과 지출까지 한곳에서.</p>
          <div className="btns">
            <button onClick={() => openSheet({ kind: 'trip-new' })}>새 여행</button>
            <Link className="alt btnlike" to="/prefs">
              설정
            </Link>
          </div>
          <div className="sync">{saveMsg}</div>
        </div>
      </div>
      <Hill />
    </header>
  );
}
