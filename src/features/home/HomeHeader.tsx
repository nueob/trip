import { Link } from 'react-router';
import { CameraIcon, CoverButton } from '../../components/CoverButton';
import { Cover } from '../../components/Cover';
import { SeasonDeco } from '../../theme/SeasonScene';
import { useUi } from '../../store/uiStore';
import type { Trip } from '../../types';

/** 겨울 하늘 띠: 버튼 + 다녀온 곳 동그라미(가로 스크롤). 아래는 눈 쌓인 물결 */
export function HomeHeader({ been }: { been: Trip[] }) {
  const openSheet = useUi((s) => s.openSheet);
  return (
    <header className="top">
      <SeasonDeco compact />
      <div className="in">
        <div className="btns">
          <Link className="iconbtn" to="/prefs" aria-label="설정">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path
                fill="currentColor"
                d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm8.4 4.6-.1-1.1 2-1.6-2-3.4-2.4 1a8 8 0 0 0-1.9-1.1L15.6 4h-4l-.4 2.5c-.7.3-1.3.6-1.9 1.1l-2.4-1-2 3.4 2 1.6a8 8 0 0 0 0 2.2l-2 1.6 2 3.4 2.4-1c.6.5 1.2.8 1.9 1.1l.4 2.5h4l.4-2.5c.7-.3 1.3-.6 1.9-1.1l2.4 1 2-3.4-2-1.6.1-1.1Z"
              />
            </svg>
          </Link>
          <button className="newbtn" onClick={() => openSheet({ kind: 'trip-new' })}>
            + 새 여행
          </button>
        </div>
        {been.length > 0 && (
          <section className="been" aria-label="다녀온 곳">
            <h2>
              다녀온 곳 <small>{been.length}</small>
            </h2>
            <ul className="bubbles">
              {been.map((t) => (
                <li key={t.id} className="bubble">
                  <Link to={'/trip/' + t.id} className="bphoto">
                    <Cover trip={t} />
                    <span className="bname">{(t.city || t.title || '여행').split(/[,·/&]/)[0].trim()}</span>
                    <span className="byear">{t.start ? t.start.slice(2, 4) + '.' + t.start.slice(5, 7) : ''}</span>
                  </Link>
                  <CoverButton tripId={t.id} className="cam" title={`${t.city || '여행'} 대표 사진 바꾸기`}>
                    <CameraIcon />
                  </CoverButton>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <svg className="drift" viewBox="0 0 1440 48" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 30C120 12 220 40 360 26s260-22 380-4 230 26 360 8 230-24 340-6v44H0Z" />
      </svg>
    </header>
  );
}
