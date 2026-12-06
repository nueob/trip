import { BODY_RANGE, HEAD_FONTS, HEAD_RANGE, TEXT_DEFAULT, usePrefs, type HeadFont } from '../../store/prefsStore';

const pct = (v: number) => Math.round(v * 100) + '%';

function Scale({ label, value, range, onChange }: { label: string; value: number; range: readonly [number, number]; onChange(v: number): void }) {
  const step = 0.05;
  const set = (v: number) => onChange(Math.min(range[1], Math.max(range[0], Math.round(v * 100) / 100)));
  return (
    <div className="tscale">
      <span className="tl">{label}</span>
      <button className="ghost tstep" onClick={() => set(value - step)} disabled={value <= range[0]} aria-label={`${label} 작게`}>
        가-
      </button>
      <input
        type="range"
        min={range[0]}
        max={range[1]}
        step={step}
        value={value}
        onChange={(e) => set(+e.target.value)}
        aria-label={label}
        aria-valuetext={pct(value)}
      />
      <button className="ghost tstep big-a" onClick={() => set(value + step)} disabled={value >= range[1]} aria-label={`${label} 크게`}>
        가+
      </button>
      <output className="tv">{pct(value)}</output>
    </div>
  );
}

/** 설정 > 글씨: 제목 글꼴, 제목·본문 크기. 바로 앱 전체에 반영된다 */
export function TextPrefs() {
  const text = usePrefs((s) => s.text);
  const setText = usePrefs((s) => s.setText);
  const resetText = usePrefs((s) => s.resetText);
  const changed = JSON.stringify(text) !== JSON.stringify(TEXT_DEFAULT);
  return (
    <div className="tprefs">
      <div className="seg" role="radiogroup" aria-label="제목 글꼴">
        {(Object.keys(HEAD_FONTS) as HeadFont[]).map((k) => (
          <button
            key={k}
            role="radio"
            aria-checked={text.headFont === k}
            className={text.headFont === k ? 'on' : ''}
            style={{ fontFamily: HEAD_FONTS[k].css }}
            onClick={() => setText({ headFont: k })}
          >
            {HEAD_FONTS[k].label}
          </button>
        ))}
      </div>
      <Scale label="제목 크기" value={text.headScale} range={HEAD_RANGE} onChange={(v) => setText({ headScale: v })} />
      <Scale label="본문 크기" value={text.bodyScale} range={BODY_RANGE} onChange={(v) => setText({ bodyScale: v })} />
      <div className="tpreview" aria-hidden="true">
        <b>도쿄 여행</b>
        <span>2026. 8.21(금) – 8.25(화) · 5일 · 장소 4곳</span>
      </div>
      {changed && (
        <button className="ghost" onClick={resetText}>
          처음 설정으로
        </button>
      )}
    </div>
  );
}
