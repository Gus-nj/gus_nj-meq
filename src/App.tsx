import { useEffect, useState } from 'react';
import { useHashPath } from './lib/router';
import { load, save } from './lib/storage';
import { Home } from './pages/Home';
import { ExamIntro, ExamSelect } from './pages/ExamSelect';
import { ExamRunner } from './pages/ExamRunner';
import { Review } from './pages/Review';
import { Practice } from './pages/Practice';
import { CheatSheet } from './pages/CheatSheet';
import { ExamPodRunner } from './pages/ExamPodRunner';
import { PodEntry } from './pages/PodEntry';
import { ExamDay } from './pages/ExamDay';
import { Flashcards } from './pages/Flashcards';
import { getAttempt } from './lib/storage';

type Theme = 'system' | 'light' | 'dark';

function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => load<Theme>('theme', 'system'));
  useEffect(() => {
    if (theme === 'system') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
    // stored raw so the pre-paint script in index.html can read it
    try {
      if (theme === 'system') localStorage.removeItem('meq.theme');
      else save('theme', theme);
      if (theme !== 'system') localStorage.setItem('meq.theme', theme);
    } catch {
      /* ignore */
    }
  }, [theme]);
  const next: Record<Theme, Theme> = { system: 'light', light: 'dark', dark: 'system' };
  const label: Record<Theme, string> = { system: 'ตามระบบ', light: 'สว่าง', dark: 'มืด' };
  return (
    <button type="button" className="btn btn-ghost btn-sm theme-btn" onClick={() => setTheme(next[theme])} aria-label={`ธีม: ${label[theme]} (กดเพื่อเปลี่ยน)`}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 1.5a6.5 6.5 0 0 1 0 13z" fill="currentColor" />
      </svg>
      <span>{label[theme]}</span>
    </button>
  );
}

function Nav({ path }: { path: string }) {
  const links = [
    ['/exam', 'สอบจำลอง'],
    ['/practice', 'ฝึกรายหัวข้อ'],
    ['/cheatsheet', 'Cheat sheet'],
    ['/flashcards', 'Flashcards'],
    ['/examday', 'เตรียมวันสอบ'],
  ];
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a href="#/" className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <span>
            MEQ Simulator <span className="brand-sub">PLO 12.2</span>
          </span>
        </a>
        <nav aria-label="เมนูหลัก" className="nav">
          {links.map(([href, label]) => (
            <a key={href} href={`#${href}`} aria-current={path.startsWith(href) ? 'page' : undefined}>
              {label}
            </a>
          ))}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <p>
        <strong>เว็บฝึกส่วนตัว ไม่ใช่ข้อสอบหรือเอกสารทางการของคณะ</strong> · ข้อสอบและ abstract ทั้งหมดแต่งขึ้นเพื่อการฝึก (fictional – for practice only)
      </p>
      <p className="muted">คำตอบเก็บไว้ในเบราว์เซอร์ของเครื่องนี้เท่านั้น ไม่มีการส่งข้อมูลออกไปที่ใด</p>
    </footer>
  );
}

export default function App() {
  const full = useHashPath();
  const [path, qs] = full.split('?');
  const query = new URLSearchParams(qs ?? '');
  const parts = path.split('/').filter(Boolean);

  let page;
  let examLayout = false;
  if (parts[0] === 'exam' && parts[1]) page = <ExamIntro setId={parts[1]} />;
  else if (parts[0] === 'exam') page = <ExamSelect />;
  else if (parts[0] === 'attempt' && parts[1]) {
    const skin = getAttempt(parts[1])?.skin ?? 'classic';
    page = skin === 'exampod' ? <ExamPodRunner key={parts[1]} attemptId={parts[1]} /> : <ExamRunner key={parts[1]} attemptId={parts[1]} />;
    examLayout = true;
  } else if (parts[0] === 'pod' && parts[1]) {
    page = <PodEntry key={parts[1]} setId={parts[1]} />;
    examLayout = true;
  } else if (parts[0] === 'review' && parts[1]) page = <Review key={parts[1]} attemptId={parts[1]} />;
  else if (parts[0] === 'practice') page = <Practice query={query} />;
  else if (parts[0] === 'cheatsheet') page = <CheatSheet />;
  else if (parts[0] === 'examday') page = <ExamDay />;
  else if (parts[0] === 'flashcards') page = <Flashcards />;
  else page = <Home />;

  return (
    <>
      <a href="#main" className="skip" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); document.getElementById('main')?.scrollIntoView(); }}>
        ข้ามไปเนื้อหาหลัก
      </a>
      {!examLayout && <Nav path={path} />}
      {page}
      <Footer />
    </>
  );
}
