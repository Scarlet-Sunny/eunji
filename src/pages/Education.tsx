import PageHead from './PageHead';
import { awards, certifications, education, skills, trainings } from '../data/profile';
import { Figure, Gantt } from '../charts';

export default function Education() {
  return (
    <>
      <PageHead eyebrow="Education · Certifications · Training" title="학력 · 자격 · 교육" lead={`학력, 자격 ${certifications.length}개, 수상 ${awards.length}건, 교육 이수 ${trainings.length}개 과정과 보유기술입니다.`} />
      <section className="section">
        <div className="inner read">
          <Figure
            title="2026년 교육 이수"
            note="공공평가 · 심사위원 양성과정과 데이터 엔지니어링 과정이 9월에 함께 진행되었습니다."
            table={{ head: ['과정', '기관', '기간'], rows: trainings.map((t) => [t.title, t.org, t.date]) }}
          >
            <Gantt from={2026} to={2027} rows={trainings.filter((t) => t.period.startsWith('2026')).reverse().map((t) => ({ label: t.title, sub: t.org, period: t.period, tip: `${t.org} · ${t.date}` }))} />
          </Figure>

          <h2 className="section-title gap">학력</h2>
          <ul className="edu-list">
            {education.map((e) => (
              <li key={e.major}>
                <span className="period">{e.period}</span>
                <div><h3>{e.school}</h3><p>{e.major}</p></div>
                <span />
              </li>
            ))}
          </ul>

          <h2 className="section-title gap">자격 · 수상</h2>
          <ul className="train-list">
            {certifications.map((c) => (
              <li key={c.name}><span className="period">{c.date}</span><div><p className="train-org">{c.org}</p><h3>{c.name}</h3></div></li>
            ))}
            {awards.map((a) => (
              <li key={a.title}><span className="period">{a.date}</span><div><p className="train-org">{a.org} <span className="tag">수상</span></p><h3>{a.title}</h3></div></li>
            ))}
          </ul>

          <h2 className="section-title gap">교육 이수</h2>
          <ul className="train-list">
            {trainings.map((t) => (
              <li key={t.title}>
                <span className="period">{t.date}</span>
                <div>
                  <p className="train-org">{t.org}</p>
                  <h3>{t.title}{t.note && ` (${t.note})`}</h3>
                </div>
              </li>
            ))}
          </ul>

          <h2 className="section-title gap">보유기술</h2>
          <p className="fig-note">경력기술서의 「보유기술」 · 「기술」 칸과 담당 모듈 · 유지보수한 업무 시스템 이름입니다.</p>
          <div className="skill-groups">
            {skills.map((g) => (
              <div key={g.group}><h3>{g.group}</h3><ul className="chip-list">{g.items.map((s) => <li key={s}>{s}</li>)}</ul></div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
