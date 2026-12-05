import { useEffect, useRef } from 'react';
import type { SeasonKey } from '../types';

const PAL: Record<string, string[]> = {
  spring: ['#ffb7cf', '#ff9dbb', '#ffd6e4'],
  summer: ['rgba(120,210,240,.7)', 'rgba(255,255,255,.9)'],
  autumn: ['#e0623a', '#e8a33a', '#c8452e', '#d98b2b'],
};

interface P {
  x: number;
  y: number;
  r: number;
  vy: number;
  sw: number;
  rot: number;
  vr: number;
  c: string;
}

/** 화면 전체 캔버스에 계절 입자(눈·꽃잎·물방울·낙엽). prefers-reduced-motion이면 그리지 않는다 */
export function SeasonFx({ season, on }: { season: SeasonKey; on: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c || !on) return;
    const rm = matchMedia('(prefers-reduced-motion: reduce)');
    if (rm.matches) return;
    const x = c.getContext('2d');
    if (!x) return;
    const kind = season;
    let W = 0;
    let H = 0;
    let raf = 0;
    const size = () => {
      const r = Math.min(2, devicePixelRatio || 1);
      W = innerWidth;
      H = innerHeight;
      c.width = W * r;
      c.height = H * r;
      x.setTransform(r, 0, 0, r, 0, 0);
    };
    size();
    const w = kind === 'winter';
    const mk = (fresh: boolean): P => ({
      x: Math.random() * W,
      y: fresh ? (kind === 'summer' ? H + 10 : -10) : Math.random() * H,
      r: w ? 1.4 + Math.random() * 2.8 : 4 + Math.random() * 4,
      vy: kind === 'summer' ? -(0.3 + Math.random() * 0.6) : w ? 0.35 + Math.random() * 0.9 : 0.5 + Math.random() * 0.7,
      sw: Math.random() * 6.3,
      rot: Math.random() * 6.3,
      vr: (Math.random() - 0.5) * 0.04,
      c: (PAL[kind] || ['#fff'])[(Math.random() * 3) | 0] || '#fff',
    });
    const n = w ? Math.min(110, Math.round(W / 7)) : Math.min(26, Math.round(W / 34));
    const ps = Array.from({ length: n }, () => mk(false));
    const draw = (p: P) => {
      x.save();
      x.translate(p.x, p.y);
      if (kind === 'winter') {
        x.fillStyle = 'rgba(255,255,255,.95)';
        x.shadowColor = 'rgba(110,80,120,.45)';
        x.shadowBlur = 3;
        x.beginPath();
        x.arc(0, 0, p.r, 0, 6.3);
        x.fill();
      } else if (kind === 'summer') {
        x.strokeStyle = p.c;
        x.lineWidth = 1.5;
        x.beginPath();
        x.arc(0, 0, p.r, 0, 6.3);
        x.stroke();
        x.fillStyle = 'rgba(255,255,255,.6)';
        x.beginPath();
        x.arc(-p.r / 3, -p.r / 3, p.r / 4, 0, 6.3);
        x.fill();
      } else {
        x.rotate(p.rot);
        x.fillStyle = p.c;
        x.globalAlpha = 0.85;
        x.beginPath();
        x.ellipse(0, 0, p.r * 1.3, p.r * (kind === 'spring' ? 0.7 : 0.55), 0, 0, 6.3);
        x.fill();
        if (kind === 'autumn') {
          x.strokeStyle = 'rgba(90,40,20,.4)';
          x.beginPath();
          x.moveTo(-p.r * 1.3, 0);
          x.lineTo(p.r * 1.3, 0);
          x.stroke();
        }
      }
      x.restore();
    };
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      x.clearRect(0, 0, W, H);
      for (const p of ps) {
        p.sw += 0.012;
        p.y += p.vy;
        p.x += Math.sin(p.sw) * 0.45 + (kind === 'autumn' ? 0.25 : 0);
        p.rot += p.vr;
        if (p.y > H + 12 || p.y < -14 || p.x > W + 14 || p.x < -14) Object.assign(p, mk(true));
        draw(p);
      }
    };
    loop();
    const onResize = () => {
      size();
      ps.forEach((p) => p.x > W && (p.x = Math.random() * W));
    };
    const onMotion = () => rm.matches && cancelAnimationFrame(raf);
    addEventListener('resize', onResize);
    rm.addEventListener('change', onMotion);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', onResize);
      rm.removeEventListener('change', onMotion);
      x.clearRect(0, 0, W, H);
    };
  }, [season, on]);

  return <canvas ref={ref} className="fx" aria-hidden="true" />;
}
