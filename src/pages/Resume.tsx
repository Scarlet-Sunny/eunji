import { Link } from 'react-router-dom';
import { advisory, aiSkill, awards, coverLetter, career, certifications, competencies, education, person, skills, tongyangSteps, trainings } from '../data/profile';
import { files } from '../data/files';
import { u } from '../lib';

/** 이력서 · 경력기술서 — 내려받기 PDF 2종은 /print/resume · /print/detail 을 인쇄해 만든다(scripts/make-pdfs.mjs).
    화면 /resume 은 둘을 이어서 보인다. 인쇄 때는 머리글 · 푸터를 감춘다. 원문에 연락처가 없어 연락처 줄은 값이 있을 때만. */
export default function Resume({ part = 'all' }: { part?: 'all' | 'resume' | 'detail' }) {
  const showResume = part !== 'detail';
  const showDetail = part !== 'resume';
  const contact = [person.email, person.phone].filter(Boolean).join(' · ');
  return (
    <section className="section resume-wrap">
      <div className="inner read">
        {part === 'all' && (
          <div className="resume-tools no-print">
            <p>이력서와 경력기술서를 PDF 파일로 받을 수 있습니다.</p>
            <div className="tool-btns">
              <a className="btn primary" href={files.resume.href} download={files.resume.name}>{files.resume.label} 받기</a>
              <a className="btn" href={files.detail.href} download={files.detail.name}>{files.detail.label} 받기</a>
              <a className="btn" href={files.letter.href} download={files.letter.name}>{files.letter.label} 받기</a>
              <Link className="btn" to="/documents">워드 · 슬라이드 파일</Link>
              <button className="btn" onClick={() => window.print()}>인쇄</button>
            </div>
          </div>
        )}
        <article className="resume">
          <header className="resume-head with-photo">
            <div>
            <h1>{person.name}{part === 'detail' && <span className="resume-kind"> 경력기술서</span>}</h1>
            <p className="resume-headline">{person.role} · {person.career}</p>
            {contact && <p className="resume-contact">{contact}</p>}
            </div>
            <img className="resume-photo" src={u(person.photo)} alt={`${person.name} 사진`} width={614} height={790} />
          </header>

          {showResume && (
            <>
              <p className="resume-summary">{person.summary}</p>

              <h2>업무역량</h2>
              <ul className="resume-comp">
                {competencies.map((c) => <li key={c.title}><strong>{c.title}</strong> — {c.body}</li>)}
              </ul>

              <h2>학력</h2>
              <ul className="resume-plain">
                {education.map((e) => <li key={e.major}><b>{e.period}</b> {e.school} {e.major}</li>)}
              </ul>

              <h2>경력사항 ({person.career.replace('총 경력 ', '총 ')})</h2>
              <ul className="resume-plain">
                {career.map((j) => <li key={j.id}><b>{j.period}</b> {j.org} {j.team} / {j.role} — {j.line}</li>)}
              </ul>

              <h2>평가 · 자문</h2>
              <ul className="resume-plain">
                <li><b>{advisory.period}</b> {advisory.org} {advisory.title} ({advisory.term})</li>
              </ul>

              <h2>AI 활용역량 평가</h2>
              <ul className="resume-plain">
                <li><b>2026.12.04</b> 종합 {aiSkill.score}점 「{aiSkill.band}」 · 직무별 평가({aiSkill.job.name}) {aiSkill.job.score}점 — {aiSkill.areas.map((a) => `${a.name} ${a.score}`).join(' · ')}</li>
              </ul>

              <h2>자격 · 수상</h2>
              <ul className="resume-plain">
                {certifications.map((c) => <li key={c.name}><b>{c.date}</b> {c.name} ({c.org})</li>)}
                {awards.map((a) => <li key={a.title}><b>{a.date}</b> {a.title} ({a.org})</li>)}
              </ul>

              <h2>교육이수</h2>
              <ul className="resume-plain">
                {trainings.map((t) => <li key={t.title}><b>{t.date}</b> {t.title}{t.note && ` (${t.note})`} — {t.org}</li>)}
              </ul>

              <h2>보유기술</h2>
              <ul className="resume-plain">
                {skills.map((g) => <li key={g.group}><b>{g.group}</b> {g.items.join(', ')}</li>)}
              </ul>
            </>
          )}

          {showResume && (
            <>
              <h2>자기소개서</h2>
              {coverLetter.map((c) => (
                <div key={c.id} className="resume-letter">
                  <p><b>{c.title}</b>{c.lead && <span className="resume-letter-lead"> · {c.lead}</span>}</p>
                  {c.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
                </div>
              ))}
            </>
          )}

          {showDetail && (
            <>
              <h2 className={showResume ? 'page-break' : ''}>경력기술서</h2>
              <div className="resume-job">
                <div className="resume-job-head">
                  <strong>{advisory.org}</strong><span>{advisory.title}</span><span className="period">{advisory.period}</span>
                </div>
                <p className="resume-proj-meta">{advisory.term} · {advisory.status}</p>
                <ul>{advisory.roles.map((r) => <li key={r}>{r}</li>)}</ul>
              </div>
              {career.map((j) => (
                <div key={j.id} className="resume-proj">
                  <div className="resume-job-head">
                    <strong>{j.org}</strong>
                    <span>{j.team} / {j.role}</span>
                    <span className="period">{j.period}</span>
                  </div>
                  <p className="resume-proj-meta">[회사 소개] {j.about}{j.scale && ` · ${j.scale}`}</p>
                  {j.id === 'tongyang-mfg' && <p className="resume-proj-meta">{tongyangSteps.slice(0, 2).map((s) => `${s.title} (${s.period})`).join(' → ')}</p>}
                  {j.groups.map((g) => (
                    <div key={g.title}>
                      <p><b>{g.title}</b> ({g.period})</p>
                      <ul>{g.lines.map((l) => <li key={l}>{l}</li>)}</ul>
                    </div>
                  ))}
                </div>
              ))}
            </>
          )}
        </article>
      </div>
    </section>
  );
}
