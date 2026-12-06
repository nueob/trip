import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { fmtRange } from '../../lib/date';
import { bestTrip, mergePack, paramToPack } from '../../lib/importBookings';
import { useTrips } from '../../store/tripStore';
import { toast } from '../../store/uiStore';
import '../prefs/prefs.css';

/** 링크(#/import?d=...)로 받은 예약 묶음을 고른 여행에 넣는 화면 */
export function ImportPage() {
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const pack = useMemo(() => paramToPack(sp.get('d') || ''), [sp]);
  const ready = useTrips((s) => s.ready);
  const tripsMap = useTrips((s) => s.trips);
  const trips = useMemo(() => Object.values(tripsMap).sort((a, b) => (b.start || '').localeCompare(a.start || '')), [tripsMap]);
  const guess = pack ? bestTrip(trips, pack) : undefined;
  const [pick, setPick] = useState('');
  const sel = pick || guess?.id || '';

  function run() {
    if (!pack || !sel) return;
    let r = { added: 0, updated: 0 };
    useTrips.getState().update(sel, (x) => {
      r = mergePack(x, pack);
    });
    toast(`예약 ${r.added}개를 넣었어요${r.updated ? `, ${r.updated}개는 고쳤어요` : ''}`);
    nav(`/trip/${sel}/book`, { replace: true });
  }

  const lines = pack
    ? [
        ...(pack.flights || []).map((f) => `✈️ ${f.no || ''} ${f.from || ''}→${f.to || ''} · ${String(f.dep || '').replace('T', ' ')}`),
        ...(pack.stays || []).map((s) => `🛏️ ${s.name} · ${s.checkin}~${s.checkout}`),
        ...(pack.tickets || []).map((k) => `🎫 ${k.title} ${k.from ? `${k.from}→${k.to}` : ''} · ${k.date} ${k.time || ''}`),
      ]
    : [];

  return (
    <section>
      <div className="ptop">
        <Link to="/" className="back" aria-label="여행 목록으로">
          ‹
        </Link>
        <h2>예약 넣기</h2>
      </div>
      <div className="pwrap">
        {!pack ? (
          <div className="pcard stitched">
            <p>링크에 든 예약을 읽지 못했어요. 받은 링크를 다시 열어 주세요.</p>
          </div>
        ) : (
          <>
            <div className="pcard stitched">
              <h3>받은 예약 {lines.length}개</h3>
              <ul className="credits">
                {lines.map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ul>
            </div>
            <div className="pcard stitched">
              <h3>어느 여행에 넣을까요?</h3>
              {!ready ? (
                <p>여행을 불러오는 중…</p>
              ) : !trips.length ? (
                <p>여행이 없어요. 먼저 여행을 만들어 주세요. 홈 화면 앱으로 쓰고 있다면, 이 링크가 열린 브라우저와 앱은 저장 공간이 따로예요.</p>
              ) : (
                <div className="form" style={{ gap: 6 }}>
                  {trips.map((t) => (
                    <label key={t.id} className="chk">
                      <input type="radio" name="trip" checked={sel === t.id} onChange={() => setPick(t.id)} />
                      <span>
                        <b>{t.title || t.city || '이름 없는 여행'}</b> <small>{fmtRange(t.start, t.end)}</small>
                      </span>
                    </label>
                  ))}
                  <div className="btns" style={{ marginTop: 8 }}>
                    <button className="pri" onClick={run} disabled={!sel}>
                      이 여행에 넣기
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
