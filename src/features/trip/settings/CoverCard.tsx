import { CameraIcon, CoverButton } from '../../../components/CoverButton';
import { Cover } from '../../../components/Cover';
import { useTrips } from '../../../store/tripStore';
import type { Trip } from '../../../types';

/** 여행 대표 사진: 홈의 동그라미와 다음 여행 카드에 쓰인다 */
export function CoverCard({ trip: t }: { trip: Trip }) {
  return (
    <div className="sum stitched covercard">
      <Cover trip={t} className="cc-img" />
      <div className="cc-txt">
        <b>대표 사진</b>
        <span>{t.cover ? '직접 올린 사진이에요' : '도시 기본 사진이에요. 내 사진으로 바꿀 수 있어요'}</span>
        <div className="cc-btns">
          <CoverButton tripId={t.id} className="ghost cc-up" title="대표 사진 올리기">
            <CameraIcon size={16} /> 사진 올리기
          </CoverButton>
          {t.cover && (
            <button
              className="ghost"
              onClick={() =>
                useTrips.getState().update(t.id, (x) => {
                  delete x.cover;
                }, '기본 사진으로 되돌렸어요')
              }
            >
              기본 사진으로
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
