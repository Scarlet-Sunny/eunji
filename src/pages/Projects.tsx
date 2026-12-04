import PageHead from './PageHead';
import { projects } from '../data/profile';
import { Bars, Figure, Gantt, Matrix } from '../charts';
import { amounts, moduleMatrix } from '../viz';

export default function Projects() {
  return (
    <>
      <PageHead eyebrow="Projects" title="프로젝트" lead={`차세대 ERP 구축 · 유지보수 리드 · 회계 기준 전환 · 금융 연동 프로젝트 ${projects.length}건입니다. 경력기술서 문장을 그대로 옮겼습니다.`} />
      <section className="section">
        <div className="inner read">
          <Figure
            title="프로젝트 기간"
            note="해양환경공단 두 프로젝트는 원문에 따로 기간이 없어 유지보수 기간 전체로 흐리게 그렸습니다."
            table={{ head: ['프로젝트', '소속', '기간'], rows: projects.map((p) => [p.title, p.org, p.period]) }}
          >
            <Gantt from={2008} to={2026} rows={projects.map((p) => ({ label: p.title, sub: p.category, period: p.period, faint: p.org === '해양환경공단', tip: `${p.title} · ${p.period}` }))} />
          </Figure>
          <Figure
            title="프로젝트에서 맡은 재무회계 모듈"
            note="경력기술서의 「~ 업무 담당」 · 「~ 의 전 Set-Up 담당」에 모듈이 적힌 프로젝트만 칠했습니다. 칸에 마우스를 올리면 프로젝트가 보입니다."
            table={{ head: ['모듈', ...projects.map((p) => p.title)], rows: moduleMatrix.map((r) => [r.label, ...r.values.map((v) => (v ? '○' : ''))]) }}
          >
            <Matrix
              cols={projects.map((p) => p.title)}
              max={1}
              rows={moduleMatrix.map((r) => ({ label: r.label, values: r.values, tips: r.values.map((_, i) => `${r.label} · ${projects[i].title}`) }))}
            />
          </Figure>
          <Figure
            title="프로젝트 금액"
            note="원문에 금액이 적힌 세 건입니다. 해양환경공단은 3년 금액입니다."
            table={{ head: ['프로젝트', '기간', '금액'], rows: amounts.map((a) => [a.label, a.period, a.text]) }}
          >
            <Bars max={100} rows={amounts.map((a) => ({ label: a.label, value: a.value, text: a.text, tip: `${a.label} · ${a.period}` }))} />
          </Figure>

          <nav className="toc" aria-label="프로젝트 목차">
            {projects.map((p) => <a key={p.id} href={`#${p.id}`}><span className="num">{p.no}</span>{p.title}</a>)}
          </nav>
          {projects.map((p) => (
            <article key={p.id} id={p.id} className="project">
              <p className="card-meta">프로젝트 {p.no} · {p.category}</p>
              <h2>{p.title}{p.amount && <span className="proj-amount">{p.amount}</span>}</h2>
              <dl className="proj-overview">
                <div><dt>기간</dt><dd>{p.period}</dd></div>
                <div><dt>소속</dt><dd>{p.org}</dd></div>
                {p.modules.length > 0 && <div><dt>담당 모듈</dt><dd>{p.modules.join(' · ')}</dd></div>}
              </dl>
              <div className="proj-sec">
                <h3>담당 업무</h3>
                <ul className="duty-list">{p.items.map((it) => <li key={it}>{it}</li>)}</ul>
              </div>
              {p.stack.length > 0 && (
                <div className="proj-foot">
                  <span>기술</span>
                  <ul className="chip-list">{p.stack.map((t) => <li key={t}>{t}</li>)}</ul>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
