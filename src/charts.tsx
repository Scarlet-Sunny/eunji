/* 그래프 부품 — 라이브러리 없이 HTML/CSS 로 그린다. 색은 강조색(남청) 한 가지 + 회색 트랙(크기 · 정도만 나타내므로 범주 색을 쓰지 않는다).
   마우스 · 키보드 초점에 말풍선(data-tip), 그래프마다 「표로 보기」를 둔다. */
import type { ReactNode } from 'react';

/** '2020.09' → 2020.667, '현재' → 오늘 */
export const ym = (s: string) => {
  if (!s.trim() || /현재/.test(s)) { const d = new Date(); return d.getFullYear() + d.getMonth() / 12; }   // 끝이 비면(「2026.11 ~」) 지금까지
  const m = s.match(/(\d{4})\.(\d{2})/);
  if (m) return +m[1] + (+m[2] - 1) / 12;
  const y = s.match(/(\d{4})/);
  return y ? +y[1] : NaN;
};
export const span = (period: string) => {
  const [a, b] = period.split('~').map((x) => x.trim());
  return [ym(a), ym(b ?? a) + 1 / 12] as const; // 끝 달을 포함
};

export function Figure({ title, note, children, table }: { title: string; note?: string; children: ReactNode; table: { head: string[]; rows: (string | number)[][] } }) {
  return (
    <figure className="fig">
      <figcaption>
        <h2 className="fig-title">{title}</h2>
        {note && <p className="fig-note">{note}</p>}
      </figcaption>
      {children}
      <details className="fig-table">
        <summary>표로 보기</summary>
        <table>
          <thead><tr>{table.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}

/** 기간 막대(간트). rows: 이름 · 기간 문자열 · 흐리게(진행 예정 등) */
export function Gantt({ rows, from, to }: { rows: { label: string; sub?: string; period: string; faint?: boolean; tip?: string }[]; from: number; to: number }) {
  const years: number[] = [];
  for (let y = Math.ceil(from); y <= Math.floor(to); y++) years.push(y);
  const pos = (v: number) => `${((v - from) / (to - from)) * 100}%`;
  return (
    <div className="gantt">
      <div className="gantt-row gantt-axis" aria-hidden="true">
        <span />
        <div className="gantt-track">
          {years.map((y) => <span key={y} className="gantt-year" style={{ left: pos(y) }}>{y}</span>)}
        </div>
      </div>
      {rows.map((r) => {
        const [a, b] = span(r.period);
        return (
          <div key={r.label + r.period} className="gantt-row">
            <span className="gantt-label">{r.label}{r.sub && <small>{r.sub}</small>}</span>
            <div className="gantt-track">
              {years.map((y) => <span key={y} className="gantt-grid" style={{ left: pos(y) }} />)}
              <span
                className={r.faint ? 'gantt-bar faint' : 'gantt-bar'}
                style={{ left: pos(Math.max(a, from)), width: `calc(${pos(Math.min(b, to))} - ${pos(Math.max(a, from))})` }}
                tabIndex={0}
                data-tip={r.tip ?? `${r.label} · ${r.period}`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** 가로 막대. max 를 주면 회색 트랙 위에 값만큼 채운다. mark 는 기준선(목표 100% 등) */
export function Bars({ rows, max, mark, markLabel }: { rows: { label: string; value: number; text: string; tip?: string }[]; max: number; mark?: number; markLabel?: string }) {
  return (
    <div className="bars">
      {rows.map((r) => (
        <div key={r.label} className="bar-row">
          <span className="bar-label">{r.label}</span>
          <div className="bar-track">
            <span className="bar-fill" style={{ width: `${Math.min(r.value / max, 1) * 100}%` }} tabIndex={0} data-tip={r.tip ?? `${r.label} · ${r.text}`} />
            {mark !== undefined && <span className="bar-mark" style={{ left: `${(mark / max) * 100}%` }} title={markLabel} />}
          </div>
          <span className="bar-value">{r.text}</span>
        </div>
      ))}
      {mark !== undefined && markLabel && <p className="bar-legend"><span className="bar-mark-key" />{markLabel}</p>}
    </div>
  );
}

/** 점 행렬 — 칸의 진하기가 값(0~max). 값 0 은 빈 칸 */
export function Matrix({ cols, rows, max }: { cols: string[]; rows: { label: string; values: number[]; tips: string[] }[]; max: number }) {
  return (
    <div className="matrix-wrap">
      <table className="matrix">
        <thead>
          <tr><th />{cols.map((c) => <th key={c} scope="col"><span>{c}</span></th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <th scope="row">{r.label}</th>
              {r.values.map((v, i) => (
                <td key={i}>
                  {v > 0
                    ? <span className="cell" style={{ background: `color-mix(in srgb, var(--accent) ${Math.round(25 + 75 * (v / max))}%, #fff)`, color: 25 + 75 * (v / max) > 60 ? '#fff' : 'var(--ink)' }} tabIndex={0} data-tip={r.tips[i]}>{v}</span>
                    : <span className="cell empty" aria-label="없음" />}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function StatRow({ items }: { items: { value: string; label: string }[] }) {
  return (
    <ul className="stat-row">
      {items.map((s) => <li key={s.label}><strong>{s.value}</strong><span>{s.label}</span></li>)}
    </ul>
  );
}

/** 전후 비교(덤벨) — 0~100 척도. lower: 낮을수록 좋은 지표(오차 · 위험도) */
export function Dumbbell({ rows }: { rows: { label: string; before: number; after: number; bText: string; aText: string; lower?: boolean; tip: string }[] }) {
  return (
    <div className="dumbbell">
      <div className="db-row db-axis" aria-hidden="true"><span /><div className="db-track">{[0, 25, 50, 75, 100].map((v) => <span key={v} className="db-tick" style={{ left: `${v}%` }}>{v}</span>)}</div><span /></div>
      {rows.map((r) => {
        const lo = Math.min(r.before, r.after), hi = Math.max(r.before, r.after);
        return (
          <div key={r.label} className="db-row">
            <span className="db-label">{r.label}{r.lower && <small>낮을수록 좋음</small>}</span>
            <div className="db-track" tabIndex={0} data-tip={r.tip}>
              {[25, 50, 75].map((v) => <span key={v} className="db-grid" style={{ left: `${v}%` }} />)}
              <span className="db-line" style={{ left: `${lo}%`, width: `${hi - lo}%` }} />
              <span className="db-dot before" style={{ left: `${r.before}%` }} />
              <span className="db-dot after" style={{ left: `${r.after}%` }} />
            </div>
            <span className="db-value">{r.bText} → <b>{r.aText}</b></span>
          </div>
        );
      })}
      <p className="db-legend"><span className="db-key before" />바꾸기 전 · 비교 대상 <span className="db-key after" />바꾼 뒤</p>
    </div>
  );
}
