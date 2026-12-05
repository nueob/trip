import './SeasonScene.css';

/** 헤더 장식: 달, 반짝이는 별과 하트, 언덕. 홈 헤더와 계절 카드 미리보기에서 함께 쓴다 */
const SPARKS: { left: string; top: string; heart?: boolean }[] = [
  { left: '52%', top: '30%' },
  { left: '46%', top: '16%', heart: true },
  { left: '58%', top: '42%' },
  { left: '70%', top: '10%' },
  { left: '92%', top: '44%', heart: true },
  { left: '38%', top: '64%' },
  { left: '63%', top: '70%', heart: true },
  { left: '84%', top: '26%' },
  { left: '40%', top: '5%' },
  { left: '76%', top: '58%' },
];

export function SeasonDeco({ compact = false }: { compact?: boolean }) {
  return (
    <>
      <span className={'moon' + (compact ? ' sm' : '')} aria-hidden="true" />
      <div className="deco" aria-hidden="true">
        {SPARKS.map((s, i) => (
          <i key={i} className={s.heart ? 'heart' : undefined} style={{ left: s.left, top: s.top }} />
        ))}
      </div>
    </>
  );
}

export function Hill() {
  return (
    <svg className="hill" viewBox="0 0 1200 70" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 40 C160 10 300 10 460 32 S760 62 940 30 S1140 14 1200 26 V70 H0Z" fill="var(--ground2)" />
      <path d="M0 52 C200 30 380 40 560 50 S900 66 1200 44 V70 H0Z" fill="var(--bg)" />
    </svg>
  );
}
