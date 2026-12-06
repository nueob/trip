import { useState } from 'react';
import { fmtN, krw, won } from '../../../lib/money';
import { shopOrder, shopTotals } from '../../../lib/shop';
import { useTrips } from '../../../store/tripStore';
import { useUi } from '../../../store/uiStore';
import type { ShopItem, Trip } from '../../../types';
import './shop.css';

type Filter = 'all' | 'todo' | 'done';
const FL: Record<Filter, string> = { all: '전체', todo: '살 것', done: '산 것' };

/** 여행별 쇼핑 리스트: 살 것 / 산 것 체크, 사진, 가격 합계 */
export function ShopTab({ trip: t }: { trip: Trip }) {
  const openSheet = useUi((s) => s.openSheet);
  const [f, setF] = useState<Filter>('all');
  const tot = shopTotals(t);
  const list = shopOrder(t.shopping).filter((s) => (f === 'all' ? true : f === 'done' ? s.done : !s.done));
  const add = () => openSheet({ kind: 'shop', tripId: t.id, data: { cur: t.cur, qty: 1, photos: [] } });
  const toggle = (s: ShopItem) =>
    useTrips.getState().update(t.id, (x) => {
      const it = x.shopping.find((q) => q.id === s.id);
      if (it) it.done = !it.done;
    });

  return (
    <>
      <div className="sum stitched shopsum">
        <div className="ss-top">
          <b className="ss-n">
            {tot.nDone}
            <small> / {tot.n}개 샀어요</small>
          </b>
          {tot.all > 0 && (
            <span className="ss-won">
              예상 {won(tot.all)}
              {tot.left > 0 && tot.nDone > 0 && <em> · 남은 {won(tot.left)}</em>}
            </span>
          )}
        </div>
        <span className="ss-bar" aria-hidden="true">
          <i style={{ width: tot.n ? (tot.nDone / tot.n) * 100 + '%' : 0 }} />
        </span>
        {tot.n > 0 && (
          <div className="seg shopseg" role="radiogroup" aria-label="보기">
            {(Object.keys(FL) as Filter[]).map((k) => (
              <button key={k} role="radio" aria-checked={f === k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>
                {FL[k]}
              </button>
            ))}
          </div>
        )}
      </div>

      {!t.shopping.length && (
        <div className="sum stitched shopempty">
          <b>쇼핑 리스트가 비어 있어요</b>
          <span>사고 싶은 물건을 사진과 함께 적어 두면, 가게에서 보여 주기도 좋아요.</span>
        </div>
      )}

      <ul className="shoplist">
        {list.map((s) => (
          <li key={s.id} className={'shopitem' + (s.done ? ' done' : '')}>
            <button className="shchk" role="checkbox" aria-checked={s.done} aria-label={`${s.name} ${s.done ? '샀어요' : '아직 안 샀어요'}`} onClick={() => toggle(s)}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button className="sh-main" onClick={() => openSheet({ kind: 'shop', tripId: t.id, id: s.id, data: { ...s, photos: [...s.photos] } })}>
              <span className="sh-ph">
                {s.photos[0] ? <img src={s.photos[0]} alt="" loading="lazy" /> : <BagIcon />}
                {s.photos.length > 1 && <small>+{s.photos.length - 1}</small>}
              </span>
              <span className="sh-txt">
                <b>
                  {s.name || '이름 없음'}
                  {s.cash && <span className="reftag cashtag">💵 현금</span>}
                </b>
                {s.store && <span className="sh-store">{s.store}</span>}
                {s.price > 0 && (
                  <span className="sh-price">
                    {fmtN(s.price)} {s.cur}
                    {s.qty > 1 && ` × ${s.qty}`}
                    {s.cur !== 'KRW' && t.rate > 0 && <em> ≈ {won(krw(t, { cur: s.cur, amount: s.price * s.qty }))}</em>}
                  </span>
                )}
                {!s.price && s.qty > 1 && <span className="sh-price">{s.qty}개</span>}
                {s.memo && <span className="sh-memo">{s.memo}</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <button className="fab" onClick={add}>
        + 살 것 추가
      </button>
    </>
  );
}

const BagIcon = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
    <path
      fill="currentColor"
      d="M7 7V6a5 5 0 0 1 10 0v1h2.2a1 1 0 0 1 1 .9l1.2 12a2 2 0 0 1-2 2.1H4.6a2 2 0 0 1-2-2.1l1.2-12a1 1 0 0 1 1-.9H7Zm2 0h6V6a3 3 0 0 0-6 0v1Zm-1 3a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm8 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z"
    />
  </svg>
);
