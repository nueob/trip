import { useId, useState, type FormEvent } from 'react';
import { SHOP_MAX_PHOTOS } from '../../../data/normalize';
import { fitPhoto } from '../../../lib/cover';
import { uid } from '../../../lib/id';
import { krw, toNum, won } from '../../../lib/money';
import { useTrips } from '../../../store/tripStore';
import { toast, useUi, type Draft } from '../../../store/uiStore';
import type { ShopItem, Trip } from '../../../types';
import { CurSelect } from '../book/CurSelect';
import { Actions } from '../book/FlightForm';

type D = Extract<Draft, { kind: 'shop' }>;

export function ShopForm({ draft: d, trip: t }: { draft: D; trip: Trip }) {
  const patch = useUi((s) => s.patchDraft);
  const close = useUi((s) => s.closeSheet);
  const fileId = useId();
  const [busy, setBusy] = useState(false);
  const e = d.data;
  const v = (k: keyof ShopItem) => String(e[k] ?? '');
  const bind = (k: keyof ShopItem) => ({ value: v(k), onChange: (ev: { target: { value: string } }) => patch({ [k]: ev.target.value }) });
  const photos = e.photos || [];
  const cur = v('cur') || t.cur;
  const price = toNum(e.price);
  const qty = Math.max(1, Math.floor(toNum(e.qty) || 1));

  async function addPhotos(files: FileList | null) {
    if (!files?.length) return;
    const room = SHOP_MAX_PHOTOS - photos.length;
    if (room <= 0) return toast(`사진은 ${SHOP_MAX_PHOTOS}장까지 넣을 수 있어요`);
    setBusy(true);
    try {
      const add: string[] = [];
      for (const f of [...files].slice(0, room)) add.push(await fitPhoto(f));
      patch({ photos: [...(useUi.getState().draft as D | null)?.data.photos || [], ...add].slice(0, SHOP_MAX_PHOTOS) });
      if (files.length > room) toast(`사진은 ${SHOP_MAX_PHOTOS}장까지라 ${room}장만 넣었어요`);
    } catch (err) {
      toast(err instanceof Error ? err.message : '사진을 읽지 못했어요');
    } finally {
      setBusy(false);
    }
  }

  function submit(ev: FormEvent) {
    ev.preventDefault();
    if (!v('name').trim()) return toast('무엇을 살지 적어 주세요');
    const it: ShopItem = {
      id: d.id || uid(),
      name: v('name').trim(),
      store: v('store').trim(),
      price: Number.isFinite(price) && price > 0 ? price : 0,
      cur,
      qty,
      memo: v('memo').trim(),
      photos,
      done: !!e.done,
      ...(e.cash ? { cash: true } : {}),
    };
    useTrips.getState().update(t.id, (x) => {
      const i = x.shopping.findIndex((q) => q.id === it.id);
      if (i >= 0) x.shopping[i] = it;
      else x.shopping.push(it);
    });
    close();
  }

  function del() {
    const id = d.id!;
    close();
    useTrips.getState().update(
      t.id,
      (x) => {
        x.shopping = x.shopping.filter((q) => q.id !== id);
      },
      '쇼핑 항목을 지웠어요',
    );
  }

  return (
    <form className="form shopform" onSubmit={submit}>
      <h3>{d.id ? '쇼핑 항목 수정' : '살 것 추가'}</h3>
      <div className="sf-photos">
        {photos.map((u, i) => (
          <span key={i} className="sf-ph">
            <img src={u} alt={`사진 ${i + 1}`} />
            <button type="button" aria-label={`사진 ${i + 1} 빼기`} onClick={() => patch({ photos: photos.filter((_, k) => k !== i) })}>
              ×
            </button>
          </span>
        ))}
        {photos.length < SHOP_MAX_PHOTOS && (
          <>
            <label htmlFor={fileId} className="sf-add">
              {busy ? '넣는 중…' : '+ 사진'}
              <small>
                {photos.length}/{SHOP_MAX_PHOTOS}
              </small>
            </label>
            <input
              id={fileId}
              className="vh"
              type="file"
              accept="image/*"
              multiple
              onChange={(ev) => {
                void addPhotos(ev.target.files);
                ev.target.value = '';
              }}
            />
          </>
        )}
      </div>
      <label>
        이름
        <input {...bind('name')} required placeholder="곤약젤리, 동전파스" />
      </label>
      <label>
        어디서
        <input {...bind('store')} placeholder="돈키호테 도톤보리점" />
      </label>
      <div className="row2">
        <label>
          가격 (1개)
          <input inputMode="decimal" {...bind('price')} placeholder="모르면 비워 두기" />
        </label>
        <CurSelect trip={t} first={t.cur} value={cur} onChange={(c) => patch({ cur: c })} />
      </div>
      <div className="row2">
        <label>
          수량
          <input inputMode="numeric" {...bind('qty')} />
        </label>
        <label className="sf-done">
          <input type="checkbox" checked={!!e.done} onChange={(ev) => patch({ done: ev.target.checked })} /> 샀어요
        </label>
      </div>
      {cur !== 'KRW' && Number.isFinite(price) && price > 0 && t.rate > 0 && <p className="hint">≈ {won(krw(t, { cur, amount: price * qty }))}</p>}
      <label className="chk">
        <input type="checkbox" checked={!!e.cash} onChange={(ev) => patch({ cash: ev.target.checked })} /> 현금으로 사야 해요
      </label>
      <label>
        메모
        <textarea {...bind('memo')} rows={2} placeholder="부탁받은 것, 색상·사이즈 등" />
      </label>
      <Actions isEdit={!!d.id} onDel={del} onClose={close} />
    </form>
  );
}
