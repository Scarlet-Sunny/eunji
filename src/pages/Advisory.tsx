import PageHead from './PageHead';
import { advisory, certifications, trainings } from '../data/profile';
import { Figure, Gantt } from '../charts';

/** 평가 · 자문 — 경력기술서 첫 칸(울산정보산업진흥원 전문가 위원)과 그 준비(양성과정 이수 · 평가전문위원 자격). 원문 그대로 */
const course = trainings.find((t) => t.title.startsWith('공공평가'))!;
const cert = certifications.find((c) => c.name === '평가전문위원')!;

export default function Advisory() {
  const path = [
    { label: course.title.replace(' 이수', ''), sub: course.org, period: course.period, tip: `${course.org} · ${course.date}` },
    { label: `${cert.name} 자격`, sub: cert.org, period: '2026.10', tip: `${cert.org} · ${cert.date}` },
    { label: `${advisory.org} ${advisory.title}`, sub: advisory.term, period: advisory.period, tip: `${advisory.org} · ${advisory.period}` },
  ];
  return (
    <>
      <PageHead eyebrow="Evaluation · Advisory" title="평가 · 자문" lead="15년 동안 쌓은 재무회계 · 정보시스템 경험을 공공 사업의 평가와 자문으로 넓히고 있습니다." />
      <section className="section">
        <div className="inner read">
          <article className="advisory-card">
            <p className="card-meta">{advisory.period} · {advisory.term}</p>
            <h2>{advisory.org} {advisory.title}</h2>
            <h3 className="gap-top-sm">역할</h3>
            <ul className="duty-list">{advisory.roles.map((r) => <li key={r}>{r}</li>)}</ul>
            <p className="status">{advisory.status}</p>
          </article>

          <div className="gap-top">
            <Figure
              title="평가위원이 되기까지"
              note="양성과정 이수 → 자격 → 위촉 순서입니다. 위원 임기는 2028년 10월까지입니다."
              table={{ head: ['단계', '기관', '시점'], rows: path.map((p) => [p.label, p.sub, p.tip.split(' · ')[1]]) }}
            >
              <Gantt from={2026} to={2029} rows={path} />
            </Figure>
          </div>

          <h2 className="section-title gap">관련 자격 · 교육</h2>
          <ul className="train-list">
            <li><span className="period">{cert.date}</span><div><p className="train-org">{cert.org}</p><h3>{cert.name}</h3></div></li>
            <li><span className="period">{course.date}</span><div><p className="train-org">{course.org}</p><h3>{course.title}</h3></div></li>
          </ul>
        </div>
      </section>
    </>
  );
}
