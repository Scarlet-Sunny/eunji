/* 콘텐츠 대조 — profile.ts 문장이 원본(「이은지.doc」을 텍스트로 뽑은 것)에 그대로 있는지(전역 §5.1). 공백을 지우고 비교.
   사용: npx vite-node scripts/check-data.ts <원본 텍스트>   (textutil -convert txt 이은지.doc) */
import { readFileSync } from 'node:fs';
import { advisory, awards, career, coverLetter, certifications, education, projects, tongyangSteps, trainings } from '../src/data/profile';
import { capMatrix, moduleMatrix } from '../src/viz';
const src = readFileSync(process.argv[2], 'utf8').normalize('NFC').replace(/\s+/g, '');
/** 자기소개서 본인 글(own) — 두 번째 인자: 「(ICT) 이력서_이은지(자소서 버젼).doc」 텍스트 */
const self = process.argv[3] ? readFileSync(process.argv[3], 'utf8').normalize('NFC').replace(/\s+/g, '') : '';
const n = (s: string) => s.normalize('NFC').replace(/\s+/g, '');
const items: [string, string][] = [];
const add = (k: string, s: string) => s && items.push([k, s]);
career.forEach((j) => {
  add('회사', j.org.replace(' (프리랜서)', '')); add('부서', j.team); add('표 담당 업무', j.line.split(' · ')[0]); add('회사 소개', j.about); add('규모', j.scale);
  j.groups.forEach((g) => { add('묶음', g.title); g.lines.forEach((l) => add('경력 ' + j.org, l)); });
});
tongyangSteps.forEach((s) => add('직급', s.title));
projects.forEach((p) => { add(`프로젝트 ${p.no}`, p.title); p.items.forEach((it) => add(`프로젝트 ${p.no} 업무`, it)); add(`프로젝트 ${p.no} 금액`, p.amount); });
[advisory.org, advisory.period, advisory.term, advisory.status, ...advisory.roles].forEach((s) => add('위원', s));
education.forEach((e) => add('학력', e.school + e.major));
certifications.forEach((c) => add('자격', c.date + c.name));
awards.forEach((a) => add('수상', a.date + a.title));
trainings.forEach((t) => add('교육', t.title));
const miss = items.filter(([, s]) => !src.includes(n(s)));
console.log(`대조 ${items.length}건, 원문에 그대로 없음 ${miss.length}건`);
miss.forEach(([k, s]) => console.log(' ✗', k, '|', s.slice(0, 80)));
console.log('\n[모듈 × 프로젝트]'); moduleMatrix.forEach((r) => console.log(r.label.padEnd(6), r.values.join(' ')));
console.log('[역량 × 경력]'); capMatrix.forEach((r) => console.log(r.label.padEnd(10), r.values.join(' ')));
if (self) {
  const own = coverLetter.filter((c) => c.own).flatMap((c) => c.paragraphs.map((p) => [c.title, p] as const));
  const bad = own.filter(([, p]) => !self.includes(n(p)));
  console.log(`\n[자기소개서] 본인 글 문단 ${own.length}개, 본인 원문에 그대로 없음 ${bad.length}개`);
  bad.forEach(([k, p]) => console.log(' ✗', k, '|', p.slice(0, 60)));
}
