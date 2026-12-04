// 내려받기 PDF 2종을 사이트 화면(인쇄 스타일)에서 만든다. 콘텐츠를 고치면: npm run build && npm run pdf && npm run build
// Chromium 은 Playwright 가 받아 둔 것을 쓴다(CHROME 으로 바꿀 수 있다). 2026-11-28: 헤드리스 Chrome --print-to-pdf 가 멈춰서 이것으로 바꿨다.
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { homedir } from 'node:os';
import { mkdirSync } from 'node:fs';
const CHROME = process.env.CHROME ?? `${homedir()}/Library/Caches/ms-playwright/chromium-1234/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`;
const srv = spawn('npx', ['vite', 'preview', '--port', '5198', '--strictPort'], { stdio: 'ignore' });
try {
  for (let i = 0; i < 40; i++) { try { await fetch('http://localhost:5198/'); break; } catch { await new Promise((r) => setTimeout(r, 300)); } }
  mkdirSync('public/files', { recursive: true });
  const b = await chromium.launch({ executablePath: CHROME });
  const p = await b.newPage();
  for (const [path, out] of [['print/resume', 'eunji-resume'], ['print/detail', 'eunji-career-detail'], ['cover-letter', 'eunji-cover-letter']]) {
    await p.goto(`http://localhost:5198/${path}`, { waitUntil: 'networkidle' });
    await p.emulateMedia({ media: 'print' });
    await p.pdf({ path: `public/files/${out}.pdf`, format: 'A4', preferCSSPageSize: true, printBackground: true });
    console.log('PDF', out);
  }
  await b.close();
} finally { srv.kill(); }
