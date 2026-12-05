import type { ReactNode } from 'react';
import { Heart } from './Heart';
import './EmptyState.css';

export function EmptyState({ title, children, actions }: { title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-hearts" aria-hidden="true">
        <Heart size={18} />
        <Heart size={26} />
        <Heart size={18} />
      </div>
      <b>{title}</b>
      {children}
      {actions && <div className="btns">{actions}</div>}
    </div>
  );
}
