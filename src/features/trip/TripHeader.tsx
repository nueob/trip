import { Link } from 'react-router';
import { CameraIcon, CoverButton } from '../../components/CoverButton';
import { Cover } from '../../components/Cover';
import { dday, fmtD } from '../../lib/date';
import type { Trip } from '../../types';

export function TripHeader({ trip: t }: { trip: Trip }) {
  const dd = dday(t);
  return (
    <div className="thead">
      <Link to="/" className="back" aria-label="여행 목록으로">
        ‹
      </Link>
      <span className="tcover">
        <Cover trip={t} />
        <CoverButton tripId={t.id} className="tcam" title="대표 사진 바꾸기 (홈 동그라미에 보여요)">
          <CameraIcon size={13} />
        </CoverButton>
      </span>
      <div className="tt">
        <h2>{t.title || t.city || '여행'}</h2>
        <small>
          {t.start ? `${t.start.slice(0, 4)}. ${fmtD(t.start)} – ${fmtD(t.end)} · ` : ''}
          {t.days.length}일{t.city ? ' · ' + t.city : ''}
        </small>
      </div>
      {dd && dd !== '다녀옴' && <span className="dd">{dd}</span>}
    </div>
  );
}
