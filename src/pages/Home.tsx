import { Link } from 'react-router-dom';
import { advisory, career, competencies, highlights, person, projects } from '../data/profile';
import { files } from '../data/files';
import { bs, u } from '../lib';
import HeroDeco from '../HeroDeco';

export default function Home() {
  return (
    <>
      <section className="hero">
        <HeroDeco />
        <div className="inner hero-grid">
          <div className="hero-rise">
            <p className="eyebrow">{person.areas}</p>
            <h1 className="hero-name">{person.name}</h1>
            <p className="hero-headline sent">{person.headline}</p>
            <p className="hero-summary sent">{bs(person.summary)}</p>
            <div className="hero-actions">
              <Link to="/resume" className="btn primary">이력서 보기</Link>
              <a href={files.resume.href} download={files.resume.name} className="btn">이력서 PDF 받기</a>
              <a href={files.detail.href} download={files.detail.name} className="btn">경력기술서 PDF 받기</a>
              <Link to="/cover-letter" className="btn">자기소개서</Link>
              <Link to="/documents" className="btn">워드 · 슬라이드 파일</Link>
            </div>
          </div>
          <img className="hero-photo" src={u(person.photo)} alt={`${person.name} 사진`} width={614} height={790} />
        </div>
      </section>

      <section className="section">
        <div className="inner">
          <h2 className="section-title">숫자로 보는 경력</h2>
          <ul className="stats">
            {highlights.map((h) => (
              <li key={h.label} className="stat">
                <strong>{h.value}</strong>
                <span className="stat-label">{h.label}</span>
                <span className="stat-note">{h.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section alt">
        <div className="inner">
          <div className="section-row">
            <h2 className="section-title">업무역량</h2>
            <Link to="/capabilities" className="more">자세히</Link>
          </div>
          <ol className="comp-mini">
            {competencies.map((c, i) => (
              <li key={c.title}><span className="num">{String(i + 1).padStart(2, '0')}</span>{c.title}</li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="inner">
          <div className="section-row">
            <h2 className="section-title">경력 흐름</h2>
            <Link to="/career" className="more">경력 전체</Link>
          </div>
          <ul className="timeline-mini">
            <li>
              <span className="period">{advisory.period}</span>
              <span className="org">{advisory.org}</span>
              <span className="role">{advisory.title}</span>
            </li>
            {career.map((j) => (
              <li key={j.id}>
                <span className="period">{j.period}</span>
                <span className="org">{j.org}</span>
                <span className="role">{[j.team, j.role].filter(Boolean).join(' ')}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section alt">
        <div className="inner">
          <div className="section-row">
            <h2 className="section-title">대표 프로젝트</h2>
            <Link to="/projects" className="more">프로젝트 {projects.length}건</Link>
          </div>
          <ul className="card-grid">
            {projects.map((p) => (
              <li key={p.id}>
                <Link to={`/projects#${p.id}`} className="card">
                  <span className="card-meta">{p.category} · {p.period}</span>
                  <span className="card-title">{p.title}</span>
                  <span className="card-body">{p.org}{p.amount && ` · ${p.amount}`}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
