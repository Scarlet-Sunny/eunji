import { useEffect, useRef } from 'react';

/* 히어로 무늬 — 점 격자 · 원장(장부) 표 · 노드 연결망 · 윤곽 도형. 장식이라 aria-hidden. namjun HeroDeco 를 가져와 원장 층을 더했다.
   효과: 마우스를 따라 층마다 다른 깊이로 몇 px 움직이고, 은은한 보랏빛이 따라온다. 노드는 천천히 깜빡이고, 장부 칸이 차례로 켜진다.
   동작 줄이기(prefers-reduced-motion)에서는 움직이지 않는다. 터치 기기는 움직임 없이 무늬만. */
const NODES: [number, number][] = [
  [780, 110], [900, 60], [1030, 140], [1140, 80], [860, 240], [1000, 290], [1130, 250], [920, 420], [1060, 470], [800, 370],
];
const LINKS: [number, number][] = [[0, 1], [1, 2], [2, 3], [0, 4], [4, 5], [5, 2], [5, 6], [6, 3], [4, 9], [9, 7], [7, 5], [7, 8], [8, 6]];
/* 원장 표 — 5행 × 4열, 켜지는 칸(행, 열) */
const LX = 640, LY = 300, CW = 70, RH = 30;
const CELLS: [number, number][] = [[0, 1], [1, 3], [2, 2], [3, 0], [4, 3], [1, 1], [3, 2]];

export default function HeroDeco() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current, hero = el?.parentElement;
    if (!el || !hero || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const layers = [...el.querySelectorAll<SVGGElement>('[data-depth]')];
    let raf = 0, tx = 0, ty = 0, x = 0, y = 0;
    const tick = () => {
      x += (tx - x) * 0.08; y += (ty - y) * 0.08;
      layers.forEach((g) => { const d = +g.dataset.depth!; g.style.transform = `translate(${(x * d).toFixed(2)}px, ${(y * d).toFixed(2)}px)`; });
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`);
      el.classList.add('lit');
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => { tx = 0; ty = 0; el.classList.remove('lit'); if (!raf) raf = requestAnimationFrame(tick); };
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerleave', leave);
    return () => { hero.removeEventListener('pointermove', move); hero.removeEventListener('pointerleave', leave); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="hero-deco" ref={root} aria-hidden="true">
      <div className="hero-glow" />
      <svg viewBox="0 0 1200 560" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="hd-dots" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="#fff" /></pattern>
          <linearGradient id="hd-fade" x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".55" stopColor="#fff" stopOpacity=".7" /><stop offset="1" stopColor="#fff" /></linearGradient>
          <mask id="hd-mask"><rect width="1200" height="560" fill="url(#hd-fade)" /></mask>
        </defs>
        <g data-depth="6"><rect width="1200" height="560" fill="url(#hd-dots)" opacity=".07" mask="url(#hd-mask)" /></g>
        <g data-depth="10" className="hd-ledger">
          <rect x={LX} y={LY} width={CW * 4} height={RH * 5} rx="6" />
          {[1, 2, 3, 4].map((r) => <line key={`r${r}`} x1={LX} y1={LY + RH * r} x2={LX + CW * 4} y2={LY + RH * r} />)}
          {[1, 2, 3].map((c) => <line key={`c${c}`} x1={LX + CW * c} y1={LY} x2={LX + CW * c} y2={LY + RH * 5} />)}
          {CELLS.map(([r, c], i) => <rect key={i} className="cell" x={LX + CW * c + 3} y={LY + RH * r + 3} width={CW - 6} height={RH - 6} rx="3" style={{ animationDelay: `${i * 0.85}s` }} />)}
        </g>
        <g data-depth="14" className="hd-net">
          {LINKS.map(([a, b]) => <line key={`${a}-${b}`} x1={NODES[a][0]} y1={NODES[a][1]} x2={NODES[b][0]} y2={NODES[b][1]} />)}
          {NODES.map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={i % 3 === 0 ? 5 : 3.5} style={{ animationDelay: `${(i * 0.7) % 5}s` }} />)}
        </g>
        <g data-depth="24" className="hd-shapes">
          <circle cx="1090" cy="430" r="120" />
          <circle cx="1090" cy="430" r="78" className="soft" />
          <polygon points="1150,10 1190,80 1110,80" className="soft" />
          <rect x="600" y="70" width="54" height="54" rx="6" transform="rotate(18 627 97)" className="soft" />
          <polygon points="560,470 602,446 644,470 644,518 602,542 560,518" />
        </g>
      </svg>
    </div>
  );
}
