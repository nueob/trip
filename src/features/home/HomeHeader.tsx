import { Link } from 'react-router';
import { SeasonDeco } from '../../theme/SeasonScene';
import { useUi } from '../../store/uiStore';

/** 얇은 계절 띠 + 니트 테두리. 문구 없이 버튼만 둔다 */
export function HomeHeader() {
  const openSheet = useUi((s) => s.openSheet);
  return (
    <header className="top">
      <SeasonDeco compact />
      <div className="in">
        <span className="mark" aria-label="여행 수첩">
          <span className="heart-ico" aria-hidden="true" />
        </span>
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
      </div>
    </header>
  );
}
