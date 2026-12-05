import { Link } from 'react-router';
import { Switch } from '../../components/Switch';
import { usePrefs } from '../../store/prefsStore';
import { useTrips } from '../../store/tripStore';
import { RestoreBackup } from './RestoreBackup';
import { SeasonPicker } from './SeasonPicker';
import './prefs.css';

export function PrefsPage() {
  const fx = usePrefs((s) => s.fx);
  const toggleFx = usePrefs((s) => s.toggleFx);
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
          <p>색감과 화면에 날리는 효과가 함께 바뀌어요.</p>
          <SeasonPicker />
        </div>
        <div className="pcard stitched">
          <h3>효과</h3>
          <div className="trow">
            <span>
              눈·꽃잎·물방울·낙엽 날리기
              <small>꺼 두면 배터리를 아낄 수 있어요. 기기에서 ‘동작 줄이기’를 켜면 자동으로 꺼져요.</small>
            </span>
            <Switch checked={fx} onChange={toggleFx} label="날리는 효과" />
          </div>
        </div>
        <RestoreBackup />
        <div className="pcard stitched">
          <h3>저장</h3>
          <p style={{ margin: 0 }}>{saveMsg} · 브라우저 데이터를 지우면 여행도 사라지니, 중요한 여행은 여행 설정 탭에서 JSON으로 백업해 두세요.</p>
        </div>
      </div>
    </section>
  );
}
