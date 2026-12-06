import { useId, type ReactNode } from 'react';
import { shrinkPhoto } from '../lib/cover';
import { useTrips } from '../store/tripStore';
import { toast } from '../store/uiStore';

/** 대표 사진 올리기. label이 숨은 file input을 연다 */
export function CoverButton({ tripId, className, title, children }: { tripId: string; className?: string; title: string; children: ReactNode }) {
  const id = useId();
  const onPick = async (f: File | undefined) => {
    if (!f) return;
    try {
      const url = await shrinkPhoto(f);
      useTrips.getState().update(tripId, (t) => {
        t.cover = url;
      });
      toast('대표 사진을 바꿨어요');
    } catch (e) {
      toast(e instanceof Error ? e.message : '사진을 읽지 못했어요');
    }
  };
  return (
    <>
      <label htmlFor={id} className={className} title={title} aria-label={title}>
        {children}
      </label>
      <input
        id={id}
        type="file"
        accept="image/*"
        className="vh"
        onChange={(e) => {
          void onPick(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </>
  );
}

export const CameraIcon = ({ size = 14 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
    <path fill="currentColor" d="M9 4h6l1.5 2H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3.5L9 4Zm3 4.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm0 2a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z" />
  </svg>
);
