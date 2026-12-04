import PageHead from './PageHead';
import { career, person, tongyangSteps } from '../data/profile';
import { Bars, Figure, Gantt, span } from '../charts';

const roleOf = (j: (typeof career)[number]) => [j.team, j.role].filter(Boolean).join(' · ');
/** 근무 개월 수 — 기간 문자열에서 센다(끝 달 포함) */
const months = (period: string) => { const [a, b] = span(period); return Math.round((b - a) * 12); };
const ymText = (m: number) => (m >= 12 ? `${Math.floor(m / 12)}년${m % 12 ? ` ${m % 12}개월` : ''}` : `${m}개월`);
const label = (j: (typeof career)[number]) => `${j.org} ${j.team}`;

export default function Career() {
  const maxM = Math.max(...career.map((j) => months(j.period)));
  return (
    <>
      <PageHead eyebrow="Work Experience" title="경력" lead={`${person.career} — 차세대 ERP 구축에서 그룹사 · 공공기관 재무회계 시스템 유지보수까지`} />
      <section className="section">
        <div className="inner read">
          <Figure
            title="경력 타임라인"
            note="막대 길이가 근무 기간입니다."
            table={{ head: ['회사', '부서 · 직급', '기간'], rows: career.map((j) => [j.org, roleOf(j), j.period]) }}
          >
            <Gantt from={2008} to={2026} rows={[...career].reverse().map((j) => ({ label: j.org, sub: roleOf(j), period: j.period, tip: `${j.org} · ${j.period}` }))} />
          </Figure>
          <Figure
            title="경력별 근무 기간"
            note="기간 문자열에서 센 개월 수입니다(시작 달과 끝 달 포함)."
            table={{ head: ['회사 · 부서', '기간', '개월'], rows: career.map((j) => [label(j), j.period, months(j.period)]) }}
          >
            <Bars max={maxM} rows={career.map((j) => ({ label: label(j), value: months(j.period), text: ymText(months(j.period)), tip: `${label(j)} · ${j.period}` }))} />
          </Figure>
          <ol className="timeline">
            {career.map((j) => (
              <li key={j.id} id={j.id} className="job">
                <div className="job-side"><p className="period">{j.period}</p></div>
                <div className="job-main">
                  <h2>{j.org}</h2>
                  <p className="job-role">{roleOf(j)}</p>
                  <p className="job-about">{j.about}{j.scale && <><br />{j.scale}</>}</p>
                  {j.id === 'tongyang-mfg' && (
                    <ul className="dots">{tongyangSteps.map((s) => <li key={s.period}>{s.title} ({s.period})</li>)}</ul>
                  )}
                  {j.groups.map((g) => (
                    <div key={g.title} className="job-group">
                      <h3>{g.title} <span className="period">{g.period}</span></h3>
                      <ul className="duty-list">{g.lines.map((l) => <li key={l}>{l}</li>)}</ul>
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
