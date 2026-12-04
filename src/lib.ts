/** 마침표 줄바꿈(애본님 규칙) — 한글 · 닫는 괄호 뒤 「. 」에서만 줄을 바꾼다. 받는 요소는 .sent(화면에서만 pre-line). 멱등. */
/** 기준 경로 — 도메인 판은 '/'. 학생 리포 판(VITE_BASE=./)은 리포 이름을 모르므로 실행 때 주소에서 읽는다:
    <아이디>.github.io/<리포>/… 이면 '/<리포>/'. 그래서 학생이 리포 이름을 무엇으로 정해도 같은 zip 이 돈다(2026-11-28). */
const VB = import.meta.env.BASE_URL;
export const BASE = !VB.startsWith('.') ? VB
  : /\.github\.io$/.test(location.hostname) && location.pathname.split('/')[1] ? `/${location.pathname.split('/')[1]}/` : '/';
/** public 폴더 파일 주소 */
export const u = (p: string) => BASE + p.replace(/^\//, '');

export const bs = (s: string) => s.replace(/([가-힣)])\.[ \t]+(?=\S)/g, '$1.\n');
