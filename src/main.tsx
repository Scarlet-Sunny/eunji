import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { BASE } from './lib';
import './styles.css';

/* 배포 뒤 열려 있던 탭이 사라진 해시 청크를 부르면 한 번만 새로고침한다(전역 §4). */
window.addEventListener('vite:preloadError', (e) => {
  e.preventDefault();
  const k = 'eunji_reloaded_for_chunk';
  try {
    if (sessionStorage.getItem(k) === location.href) return;
    sessionStorage.setItem(k, location.href);
  } catch { /* 저장이 막힌 환경 */ }
  location.reload();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={BASE.replace(/\/$/, '') || '/'}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
