import { Link } from 'react-router';
import { useTrips } from '../../store/tripStore';
import { COVERS } from '../../lib/cover';
import { RestoreBackup } from './RestoreBackup';
import { SeasonPicker } from './SeasonPicker';
import { TextPrefs } from './TextPrefs';
import './prefs.css';

export function PrefsPage() {
  const saveMsg = useTrips((s) => s.saveMsg);
  return (
    <section>
      <div className="ptop">
        <Link to="/" className="back" aria-label="여행 목록으로">
          ‹
        </Link>
        <h2>설정</h2>
      </div>
      <div className="pwrap">
        <div className="pcard stitched">
          <h3>계절 테마</h3>
          <p>헤더와 카드 색감이 계절에 맞게 바뀌어요.</p>
          <SeasonPicker />
        </div>
        <div className="pcard stitched">
          <h3>글씨</h3>
          <p>제목 글꼴과 글씨 크기를 바꾸면 앱 전체에 바로 적용돼요.</p>
          <TextPrefs />
        </div>
        <RestoreBackup />
        <div className="pcard stitched">
          <h3>저장</h3>
          <p style={{ margin: 0 }}>{saveMsg} · 브라우저 데이터를 지우면 여행도 사라지니, 중요한 여행은 여행 설정 탭에서 JSON으로 백업해 두세요.</p>
        </div>
        <div className="pcard stitched">
          <h3>도시 기본 사진 출처</h3>
          <p>위키미디어 공용(Wikimedia Commons)의 자유 이용 사진을 잘라 썼어요. 여행 설정 탭에서 내 사진으로 바꿀 수 있어요.</p>
          <ul className="credits">
            {COVERS.map((c) => (
              <li key={c.key}>{c.credit}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
