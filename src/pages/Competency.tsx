import PageHead from './PageHead';
import { aiSkill, aptitude, career, competencies, person } from '../data/profile';
import { Bars, Figure, Matrix } from '../charts';
import { capMatrix, capWords } from '../viz';
import { bs } from '../lib';

const colName = (j: (typeof career)[number]) => `${j.org.replace('(주)', '')} ${j.team}`;

export default function Competency() {
  return (
    <>
      <PageHead eyebrow="Work Capabilities" title="업무역량" lead={person.tagline} />
      <section className="section">
        <div className="inner read">
          <ol className="comp-list">
            {competencies.map((c, i) => (
              <li key={c.title}>
                <span className="num">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h2>{c.title}</h2>
                  <p className="sent">{bs(c.body)}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="gap-top">
            <Figure
              title="경력마다 드러난 업무역량"
              note="각 업무역량의 낱말이 경력기술서 담당 업무 문장에 나온 횟수입니다. 진할수록 많이 나왔습니다."
              table={{ head: ['업무역량', '센 낱말', ...career.map(colName)], rows: capMatrix.map((r, i) => [r.label, capWords[i].words.join(', '), ...r.values]) }}
            >
              <Matrix
                cols={career.map(colName)}
                max={Math.max(...capMatrix.flatMap((r) => r.values))}
                rows={capMatrix.map((r) => ({ label: r.label, values: r.values, tips: r.values.map((v, i) => `${colName(career[i])} · ${r.label} ${v}회`) }))}
              />
            </Figure>
          </div>

          <h2 className="section-title gap" id="aptitude">IT 분야 적성 진단</h2>
          <p className="sent fig-note">{bs(`${aptitude.source} 결과입니다. 가장 높은 성향은 「${aptitude.headline}」 — ${aptitude.topNote}`)}</p>
          <Figure
            title="여덟 가지 성향 점수"
            note="진단 결과 점수 그대로입니다. 가장 높은 점수를 막대 끝으로 그렸습니다."
            table={{ head: ['성향', '점수'], rows: aptitude.traits.map((x) => [x.name, x.score]) }}
          >
            <Bars max={Math.max(...aptitude.traits.map((x) => x.score))} rows={aptitude.traits.map((x) => ({ label: x.name, value: x.score, text: String(x.score) }))} />
          </Figure>
          <Figure
            title="가까운 IT 분야 다섯"
            note="분야마다 맞는 정도(100점 기준)입니다. 다섯 분야 모두 「잘 맞음」이며, 이수한 데이터 엔지니어링이 2위입니다."
            table={{ head: ['분야', '점수', '판정', '하는 일'], rows: aptitude.fields.map((f) => [f.name, f.score, f.level, f.desc]) }}
          >
            <Bars max={100} rows={aptitude.fields.map((f) => ({ label: f.name, value: f.score, text: `${f.score}`, tip: `${f.name} · ${f.level} ${f.score} · ${f.desc}` }))} />
          </Figure>

          <h2 className="section-title gap" id="ai-skill">AI 활용역량 평가</h2>
          <p className="sent fig-note">{bs(`${aiSkill.source} 결과입니다. ${aiSkill.bandNote}`)}</p>
          <ul className="stat-row ai-stats">
            <li><strong>{aiSkill.score}점</strong><span>종합 점수 · 「{aiSkill.band}」</span></li>
            <li><strong>{aiSkill.job.score}점</strong><span>직무별 평가 ({aiSkill.job.name}) {aiSkill.job.correct}/{aiSkill.job.total}</span></li>
            <li><strong>{aiSkill.common.correct} / {aiSkill.common.total}</strong><span>공통 진단 객관식 정답</span></li>
            <li><strong>100점</strong><span>강점: {aiSkill.strengths}</span></li>
          </ul>
          <Figure
            title="여섯 영역 점수"
            note="평가 보고서의 영역별 종합 점수 그대로입니다. 세로선은 「활용」 기준(60점)입니다. 여섯 영역 모두 기준을 넘었습니다."
            table={{ head: ['영역', '뜻', '점수'], rows: aiSkill.areas.map((a) => [a.name, a.short, a.score]) }}
          >
            <Bars max={100} mark={60} markLabel="「활용」 기준 60점"
              rows={aiSkill.areas.map((a) => ({ label: a.name, value: a.score, text: String(a.score), tip: `${a.name} ${a.score} · ${a.short}` }))} />
          </Figure>
          <blockquote className="mentor-note">
            <p className="sent">{bs(aiSkill.mentor)}</p>
            <cite>— {aiSkill.mentorBy}</cite>
          </blockquote>
        </div>
      </section>
    </>
  );
}
