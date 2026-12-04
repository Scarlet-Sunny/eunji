import { useEffect, useState } from 'react';
import { NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { person } from './data/profile';
import Home from './pages/Home';
import Competency from './pages/Competency';
import Career from './pages/Career';
import Projects from './pages/Projects';
import Education from './pages/Education';
import Advisory from './pages/Advisory';
import CoverLetter from './pages/CoverLetter';
import Resume from './pages/Resume';
import Documents from './pages/Documents';

const menu = [
  { to: '/', label: '홈', end: true },
  { to: '/capabilities', label: '업무역량' },
  { to: '/career', label: '경력' },
  { to: '/projects', label: '프로젝트' },
  { to: '/advisory', label: '평가·자문' },
  { to: '/cover-letter', label: '자기소개서' },
  { to: '/education', label: '학력·교육' },
  { to: '/resume', label: '이력서' },
  { to: '/documents', label: '이력서 파일' },
];

export default function App() {
  const { pathname, hash } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) { el.scrollIntoView(); return; }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <div className="app">
      <header className="nav">
        <div className="inner nav-inner">
          <NavLink to="/" className="brand">
            <span className="brand-name">{person.name}</span>
            <span className="brand-sub">{person.role}</span>
          </NavLink>
          <button className="nav-toggle" aria-expanded={open} aria-controls="nav-menu" onClick={() => setOpen(!open)}>
            {open ? '닫기' : '메뉴'}
          </button>
          <nav id="nav-menu" className={open ? 'nav-menu open' : 'nav-menu'} aria-label="주 메뉴">
            {menu.map((m) => (
              <NavLink key={m.to} to={m.to} end={m.end}>{m.label}</NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/capabilities" element={<Competency />} />
          <Route path="/career" element={<Career />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/education" element={<Education />} />
          <Route path="/advisory" element={<Advisory />} />
          <Route path="/cover-letter" element={<CoverLetter />} />
          <Route path="/resume" element={<Resume />} />
          <Route path="/print/resume" element={<Resume part="resume" />} />
          <Route path="/print/detail" element={<Resume part="detail" />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>

      <footer className="footer">
        <div className="inner footer-inner">
          <div>
            <p className="footer-name">{person.name} <span>{person.role}</span></p>
            {(person.email || person.phone) && (
              <p className="footer-contact">
                {person.email && <a href={`mailto:${person.email}`}>{person.email}</a>}
                {person.email && person.phone && <span className="sep">·</span>}
                {person.phone && <a href={`tel:${person.phone.replace(/-/g, '')}`}>{person.phone}</a>}
              </p>
            )}
          </div>
          <p className="footer-bottom">
            <span>© {new Date().getFullYear()} {person.name}. All rights reserved.</span>
            <span className="nowrap"><span className="sep">|</span>Designed &amp; Developed by Aebon, Ph.D</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
