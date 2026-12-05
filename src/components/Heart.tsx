import './Heart.css';

/** 하트 모양 일차 표시 */
export function Heart({ color, size = 14 }: { color?: string; size?: number }) {
  return (
    <span
      className="heart-ico"
      aria-hidden="true"
      style={{ ['--c' as string]: color, width: size, height: Math.round((size * 13) / 14) }}
    />
  );
}
