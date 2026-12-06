import { Link } from 'react-router';

export type TabKey = 'plan' | 'book' | 'shop' | 'money' | 'set';
const LABEL: Record<TabKey, string> = { plan: '일정', book: '예약', shop: '쇼핑', money: '가계부', set: '설정' };

export function TripTabs({ tripId, tab }: { tripId: string; tab: TabKey }) {
  return (
    <nav className="tabs" role="tablist">
      {(Object.keys(LABEL) as TabKey[]).map((k) => (
        <Link
          key={k}
          role="tab"
          aria-selected={tab === k}
          className={tab === k ? 'on' : undefined}
          to={`/trip/${tripId}${k === 'plan' ? '' : '/' + k}`}
          replace
        >
          {LABEL[k]}
        </Link>
      ))}
    </nav>
  );
}
