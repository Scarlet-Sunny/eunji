/* 내려받기 파일 — 사이트 화면을 인쇄해 만든 PDF(scripts/make-pdfs.mjs). 원본 doc 은 생년월일 · 성별이 있어 올리지 않는다(2026-12-04). */
import { u } from '../lib';

export const files = {
  resume: { href: u('/files/eunji-resume.pdf'), name: '이은지_이력서.pdf', label: '이력서 PDF' },
  letter: { href: u('/files/eunji-cover-letter.pdf'), name: '이은지_자기소개서.pdf', label: '자기소개서 PDF' },
  detail: { href: u('/files/eunji-career-detail.pdf'), name: '이은지_경력기술서.pdf', label: '경력기술서 PDF' },
};
