import { won } from '../../../lib/money';

export function BarRows({ title, rows }: { title: string; rows: { key: string; label: string; value: number; color?: string }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="sum stitched">
      <b>{title}</b>
      <div className="rows">
        {rows.map((r) => (
          <div className="rw" key={r.key} style={r.color ? { ['--c' as string]: r.color } : undefined}>
            <span>{r.label}</span>
            <span className="t">
              <i style={{ width: (r.value / max) * 100 + '%' }} />
            </span>
            <span className="v">{won(r.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
