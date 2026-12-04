/* 그래프에 쓰는 값 — 모두 profile.ts 원문의 수치이거나 원문에서 센 것(지어낸 점수 없음). */
import { career, coverLetter, projects } from './data/profile';

const count = (text: string, w: string) => text.split(w).length - 1;
const jobText = (id: string) => {
  const j = career.find((x) => x.id === id)!;
  return [j.line, ...j.groups.flatMap((g) => [g.title, ...g.lines])].join(' ');
};

/** 재무회계 모듈 × 프로젝트 — 프로젝트마다 맡은 모듈(경력기술서 「~ 업무 담당」 · 「~ 의 전 Set-Up」) */
export const modules = ['채권', '채무', '고정자산', '세무'];
export const moduleMatrix = modules.map((m) => ({
  label: m,
  values: projects.map((p) => (p.modules.includes(m) ? 1 : 0)),
}));

/** 업무역량 × 경력 — 각 역량의 낱말이 그 경력의 담당 업무 문장에 나온 횟수 */
export const capWords: { label: string; words: string[] }[] = [
  { label: 'ERP 구축', words: ['차세대', 'Set-Up', 'To-Be', '요구사항'] },
  { label: '운영 · 유지보수', words: ['유지보수', '문의', '지원'] },
  { label: '데이터 검증', words: ['데이터', '정합성', '원인 분석'] },
  { label: '프로그램 개발', words: ['프로그램', '개발', '설계'] },
  { label: '관리 · 리드', words: ['리더', '관리', '일정'] },
];
export const capMatrix = capWords.map((c) => ({
  label: c.label,
  values: career.map((j) => c.words.reduce((n, w) => n + count(jobText(j.id), w), 0)),
}));

/** 프로젝트 금액 — 원문에 금액이 적힌 것만(억원) */
export const amounts = [
  { label: '동양메이저.시멘트 차세대', value: 100, text: '100억원', period: '2008.04 ~ 2009.04' },
  { label: '동양매직 차세대', value: 47, text: '47억원', period: '2010.12 ~ 2011.12' },
  { label: '해양환경공단 ERP 유지보수', value: 34.8, text: '3480백만원(3년)', period: '2020.08 ~ 2025.12' },
];

/** 자기소개서 문단 × 경험 — 경험 낱말이 문단에 나온 횟수 */
export const experiences: { label: string; words: string[] }[] = [
  { label: 'ERP 구축', words: ['차세대', '구축', '요구사항'] },
  { label: '운영 · 유지보수', words: ['유지보수', '운영'] },
  { label: '데이터 검증', words: ['데이터', '검증', '정합성'] },
  { label: '재무회계 업무', words: ['재무', '회계', '채권', '채무', '전표'] },
  { label: '연계 · 인터페이스', words: ['연계', '인터페이스', '펌뱅킹', '은행'] },
  { label: 'AI · 평가', words: ['AI', '평가'] },
];
export const letterMatrix = experiences.map((e) => ({
  label: e.label,
  values: coverLetter.map((c) => e.words.reduce((n, w) => n + count([c.lead, ...c.paragraphs].join(' '), w), 0)),
}));
