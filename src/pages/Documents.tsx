import { useCallback, useEffect, useRef, useState } from 'react';
import PageHead from './PageHead';
import docs from '../data/docs.json';
import { u } from '../lib';

/* 이력서 파일 — deckgen 으로 구운 슬라이드 · 워드 파일과 PDF. 미리보기는 쪽 그림(public/preview-docs · preview-slides/<id>/NN.jpg).
   파일 · 그림 · docs.json 은 scripts/deckgen/build.py 가 만든다. */
type Doc = (typeof docs)[number];
const pageSrc = (d: Doc, n: number) => u(`/${d.dir}/${d.id}/${String(n).padStart(2, '0')}.jpg`);   // preview-docs · preview-slides 두 폴더(학생 업로드 100개 제한)
const groups: { kind: string; title: string; note: string }[] = [
  { kind: 'pdf', title: 'PDF', note: '바로 제출할 수 있는 판입니다.' },
  { kind: 'word', title: '워드 문서 (.docx)', note: '워드에서 열어 회사마다 고쳐 쓸 수 있습니다.' },
  { kind: 'slides', title: '슬라이드 (.pptx)', note: '면접 발표 · 포트폴리오 설명용입니다. 같은 내용을 세 가지 디자인으로 만들었습니다.' },
];
const ext = (d: Doc) => d.file.split('.').pop()!.toUpperCase();

export default function Documents() {
  const [open, setOpen] = useState<Doc | null>(null);
  return (
    <>
      <PageHead eyebrow="Documents" title="이력서 파일" lead="이력서 · 자기소개서 · 포트폴리오를 PDF, 워드, 슬라이드로 받을 수 있습니다. 받기 전에 「미리보기」로 모든 쪽을 볼 수 있습니다." />
      <section className="section">
        <div className="inner">
          {groups.map((g) => (
            <div key={g.kind} className="doc-group">
              <h2 className="section-title">{g.title}</h2>
              <p className="doc-group-note">{g.note}</p>
              <ul className="doc-grid">
                {docs.filter((d) => d.kind === g.kind).map((d) => (
                  <li key={d.id} className={`doc-card kind-${d.kind}`}>
                    <button className="doc-thumb" onClick={() => setOpen(d)} aria-label={`${d.name} 미리보기`}>
                      <img src={pageSrc(d, 1)} alt="" loading="lazy" />
                      <span className="doc-pages">{d.pages}{d.kind === 'slides' ? '장' : '쪽'}</span>
                    </button>
                    <div className="doc-body">
                      <h3>{d.name}</h3>
                      <p>{d.desc}</p>
                      <div className="doc-actions">
                        <button className="btn" onClick={() => setOpen(d)}>미리보기</button>
                        <a className="btn primary" href={u(d.file)} download={d.fileName}>{ext(d)} 받기</a>
                        {d.kind !== 'pdf' && <a className="btn ghost" href={u(d.pdf)} download={d.fileName.replace(/\.\w+$/, '.pdf')}>PDF</a>}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
      {open && <Viewer doc={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function Viewer({ doc, onClose }: { doc: Doc; onClose: () => void }) {
  const [n, setN] = useState(1);
  const strip = useRef<HTMLDivElement>(null);
  const go = useCallback((k: number) => setN((v) => Math.min(doc.pages, Math.max(1, v + k))), [doc.pages]);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight' || e.key === 'PageDown') go(1);
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus(); };
  }, [go, onClose]);
  useEffect(() => { strip.current?.querySelector<HTMLElement>(`[data-n="${n}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center' }); }, [n]);
  // 다음 쪽 그림을 미리 받아 둔다
  useEffect(() => { if (n < doc.pages) { const i = new Image(); i.src = pageSrc(doc, n + 1); } }, [n, doc]);
  const unit = doc.kind === 'slides' ? '장' : '쪽';

  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label={`${doc.name} 미리보기`} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="viewer-bar">
        <p className="viewer-title">{doc.name}</p>
        <p className="viewer-count" aria-live="polite">{n} / {doc.pages}{unit}</p>
        <div className="viewer-tools">
          <a className="btn primary" href={u(doc.file)} download={doc.fileName}>{ext(doc)} 받기</a>
          <button className="btn ghost-light" onClick={onClose} autoFocus>닫기</button>
        </div>
      </div>
      <div className={`viewer-stage kind-${doc.kind}`} onClick={(e) => e.target === e.currentTarget && onClose()}>
        <button className="viewer-nav prev" onClick={() => go(-1)} disabled={n === 1} aria-label="이전 쪽">‹</button>
        <img key={n} src={pageSrc(doc, n)} alt={`${doc.name} ${n}${unit}`} />
        <button className="viewer-nav next" onClick={() => go(1)} disabled={n === doc.pages} aria-label="다음 쪽">›</button>
      </div>
      <div className="viewer-strip" ref={strip}>
        {Array.from({ length: doc.pages }, (_, i) => i + 1).map((k) => (
          <button key={k} data-n={k} className={k === n ? 'on' : ''} onClick={() => setN(k)} aria-label={`${k}${unit}`} aria-current={k === n}>
            <img src={pageSrc(doc, k)} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  );
}
