import PageHead from './PageHead';
import { coverLetter, person } from '../data/profile';
import { files } from '../data/files';
import { Figure, Matrix } from '../charts';
import { experiences, letterMatrix } from '../viz';
import { bs } from '../lib';

/** 자기소개서 — 정본 사실(이력서 · 경력기술서 · 평가)로 엮은 글. 내려받기 PDF 는 이 화면을 인쇄한다(scripts/make-pdfs.mjs). */
export default function CoverLetter() {
  const contact = [person.email, person.phone].filter(Boolean).join(' · ');
  return (
    <>
      <PageHead eyebrow="Cover Letter" title="자기소개서" lead="Oracle ERP 재무회계 구축 · 운영 경력을 처음부터 지금까지 소개합니다." />
      <section className="section">
        <div className="inner prose">
          <div className="resume-tools no-print">
            <p>자기소개서를 PDF · 워드 파일로 받을 수 있습니다.</p>
            <a className="btn primary" href={files.letter.href} download={files.letter.name}>{files.letter.label} 받기</a>
          </div>
          <header className="print-only letter-head">
            <h1>자기소개서</h1>
            <p>{person.name}{contact && ` · ${contact}`}</p>
          </header>
          <div className="no-print">
            <Figure
              title="문단마다 꺼낸 경험"
              note="문단마다 어떤 경험을 꺼냈는지, 그 경험의 낱말이 나온 횟수입니다. 경력 네 문단은 본인이 쓴 글 그대로이고, 첫 문단 · 2026년 · 포부 문단은 이력서 사실로 엮었습니다."
              table={{ head: ['경험', '센 낱말', ...coverLetter.map((c) => c.title)], rows: letterMatrix.map((r, i) => [r.label, experiences[i].words.join(', '), ...r.values]) }}
            >
              <Matrix
                cols={coverLetter.map((c) => c.title)}
                max={Math.max(...letterMatrix.flatMap((r) => r.values))}
                rows={letterMatrix.map((r) => ({ label: r.label, values: r.values, tips: r.values.map((v, i) => `${coverLetter[i].title} · ${r.label} ${v}회`) }))}
              />
            </Figure>
          </div>
          <nav className="chips no-print" aria-label="자기소개서 문단">
            {coverLetter.map((c) => <a key={c.id} href={`#${c.id}`}>{c.title}</a>)}
          </nav>
          {coverLetter.map((c) => (
            <article key={c.id} id={c.id} className="letter">
              <h2>{c.title}</h2>
              {c.lead && <p className="letter-lead">{c.lead}</p>}
              {c.paragraphs.map((p, i) => <p key={i} className="sent">{bs(p)}</p>)}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
