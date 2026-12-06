import type { ReactNode } from 'react';

export type Tone = 'flight' | 'stay' | 'train' | 'attraction' | 'restaurant';

/** 예약 종류별 아이콘 (선 아이콘, currentColor) */
export const TONE_ICON: Record<Tone, ReactNode> = {
  flight: <path d="M21 15.5v-2l-8-5V3.8a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5z" fill="currentColor" />,
  stay: (
    <path
      d="M4 20V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v4h4a1 1 0 0 1 1 1v10M2 20h20M8 8h3M8 12h3M8 16h3M17 13h0M17 16h0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  ),
  train: (
    <path
      d="M7 3h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm-3 8h16M8 15h.01M16 15h.01M8 18l-2 3M16 18l2 3"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  ),
  attraction: (
    <path
      d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4Zm11-2v12"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeDasharray="0"
    />
  ),
  restaurant: (
    <path
      d="M7 3v8m-3-8v5a3 3 0 0 0 6 0V3M7 11v10M17 21V3c-2.2 1-4 3.5-4 7v4h4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
};

export const ToneIcon = ({ tone, size = 18 }: { tone: Tone; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
    {TONE_ICON[tone]}
  </svg>
);

/**
 * 표 모양 껍데기: 왼쪽 본문 + 점선 절취선 + 오른쪽 꼬리표. 종류마다 색이 다르다.
 * label은 위쪽 작은 영문 표기 (BOARDING PASS 등)
 */
export function TicketShell({ tone, label, onOpen, aria, children, stub }: { tone: Tone; label: string; onOpen(): void; aria: string; children: ReactNode; stub: ReactNode }) {
  return (
    <button className={'tk tk-' + tone} onClick={onOpen} aria-label={aria}>
      <span className="tk-main">
        <span className="tk-label">
          <ToneIcon tone={tone} size={14} /> {label}
        </span>
        {children}
      </span>
      <span className="tk-stub">{stub}</span>
    </button>
  );
}

/** 꼬리표 안의 이름/값 한 줄 */
export const StubRow = ({ k, v }: { k: string; v?: string | number }) =>
  v ? (
    <span className="tk-kv">
      <small>{k}</small>
      <b>{v}</b>
    </span>
  ) : null;
