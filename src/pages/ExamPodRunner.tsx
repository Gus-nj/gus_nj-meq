import { useCallback, useEffect, useRef, useState } from 'react';
import { getSet, sectionNumber } from '../data';
import { type Attempt, useAttempt } from '../lib/storage';
import { navigate } from '../lib/router';
import { objectives } from '../lib/objectives';
import type { Confidence } from '../lib/scaffolds';
import { RichText } from '../components/RichText';
import { PaperView } from '../components/PaperView';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ConfidencePicker, HelpPanel } from '../components/HelpPanel';
import { toggleIn } from '../components/GradeCard';
import { advance } from './ExamRunner';

const WARN_MS = 60_000;

function hms(ms: number) {
  const t = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  return [h, m, s].map((x) => String(x).padStart(2, '0')).join(':');
}

/** Icons drawn to echo the Exam Pod toolbar */
const Icon = {
  grid: (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.6">
        <rect x="2" y="2" width="7" height="7" rx="1" />
        <rect x="13" y="2" width="7" height="7" rx="1" />
        <rect x="2" y="13" width="7" height="7" rx="1" />
        <rect x="13" y="13" width="7" height="7" rx="1" />
      </g>
    </svg>
  ),
  star: (filled: boolean) => (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  ),
};

export function ExamPodRunner({ attemptId }: { attemptId: string }) {
  const [attempt, update] = useAttempt(attemptId);
  const set = attempt ? getSet(attempt.setId) : undefined;
  const guided = attempt?.mode === 'guided';
  const [now, setNow] = useState(() => Date.now());
  const [view, setView] = useState(() => attempt?.sectionIndex ?? 0);
  const [qi, setQi] = useState(0);
  const [dash, setDash] = useState(false);
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState<'submit' | 'quit' | 'finish' | null>(null);
  const [appealOpen, setAppealOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [extra, setExtra] = useState<Record<string, number>>({});
  const [paperOpen, setPaperOpen] = useState(true);
  const lastIndex = useRef(attempt?.sectionIndex ?? 0);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? null : t)), 5000);
  }, []);

  // exam: auto-advance on expiry (also catches up after refresh)
  useEffect(() => {
    if (!attempt || !set || attempt.finishedAt || guided) return;
    if (now >= attempt.sectionEndsAt) update((a) => advance(a, set, now, false));
  }, [now, attempt, set, update, guided]);

  // exam: follow the live section
  useEffect(() => {
    if (!attempt || !set || guided) return;
    if (attempt.sectionIndex !== lastIndex.current) {
      const prev = set.sections[lastIndex.current];
      lastIndex.current = attempt.sectionIndex;
      setView(attempt.sectionIndex);
      setQi(0);
      window.scrollTo(0, 0);
      if (prev && !attempt.finishedAt)
        flash(prev.kind === 'handout' ? 'เริ่มตอนถัดไปแล้ว — ใช้เอกสาร print-out ได้' : `${prev.title} — หมดเวลา/ส่งแล้ว ล็อกคำตอบ ย้อนกลับไม่ได้`);
    }
  }, [attempt, set, guided, flash]);

  useEffect(() => {
    if (attempt?.finishedAt) navigate(`/review/${attempt.id}`);
  }, [attempt?.finishedAt, attempt?.id]);

  const patch = useCallback((fn: (a: Attempt) => Partial<Attempt>) => update((a) => ({ ...a, ...fn(a) })), [update]);

  if (!attempt || !set) {
    return (
      <main className="page narrow" id="main">
        <h1>ไม่พบการสอบนี้</h1>
        <a className="btn btn-primary" href="#/exam">
          เลือกชุดข้อสอบ
        </a>
      </main>
    );
  }
  const section = set.sections[view];
  if (!section) return null;

  const remaining = attempt.sectionEndsAt - now;
  const warning = !guided && remaining <= WARN_MS && remaining > 0;
  const critical = !guided && remaining <= 10_000;
  const handout = section.kind === 'handout';
  const qs = section.questions;
  const q = qs[Math.min(qi, qs.length - 1)];
  const num = sectionNumber(set, view);
  const answer = q ? attempt.answers[q.id] ?? '' : '';
  const savedText = q ? attempt.saved?.[q.id] : undefined;
  const isSaved = q ? savedText !== undefined && savedText === answer && answer.trim() !== '' : false;
  const dirty = q ? answer.trim() !== '' && !isSaved : false;
  const completed = qs.filter((x) => (attempt.saved?.[x.id] ?? '').trim() !== '').length;
  const starred = qs.filter((x) => attempt.starred?.[x.id]).length;
  const helpLevel = q ? attempt.help?.[q.id] ?? 0 : 0;

  const go = (i: number) => {
    setQi(i);
    window.scrollTo(0, 0);
  };
  const saveCurrent = () => {
    if (!q) return;
    patch((a) => ({ saved: { ...a.saved, [q.id]: a.answers[q.id] ?? '' } }));
    flash('Saved');
  };

  // guided: section tabs, can move freely
  const canPrevSection = guided && view > 0;
  const canNextSection = guided ? view < set.sections.length - 1 : false;

  return (
    <div className="ep" style={{ ['--ep-scale' as string]: scale }}>
      <header className="ep-bar">
        <div className="ep-row">
          <button type="button" className="ep-icon" onClick={() => setDash(true)} aria-label="Dashboard: ภาพรวมข้อในตอนนี้" disabled={handout}>
            {Icon.grid}
          </button>
          <div className="ep-pager">
            <button type="button" className="ep-chev" onClick={() => go(qi - 1)} disabled={handout || qi <= 0} aria-label="ข้อก่อนหน้า">
              ‹
            </button>
            <span className="ep-count" aria-live="polite">
              {handout ? '—' : `${qi + 1} / ${qs.length}`}
            </span>
            <button type="button" className="ep-chev" onClick={() => go(qi + 1)} disabled={handout || qi >= qs.length - 1} aria-label="ข้อถัดไป">
              ›
            </button>
          </div>
          <div className="ep-right">
            {guided ? (
              <span className="ep-timer ep-timer-soft" role="timer" aria-label={`ใช้เวลาไป ${hms(now - attempt.startedAt)}`}>
                <span className="ep-mode">โหมดเรียนรู้</span> {hms(now - attempt.startedAt)}
              </span>
            ) : (
              <span className={`ep-timer ${warning ? 'warn' : ''} ${critical ? 'crit' : ''}`} role="timer" aria-label={`เวลาที่เหลือ ${hms(remaining)}`}>
                {hms(remaining)}
              </span>
            )}
            <div className="ep-menu-wrap">
              <button type="button" className="ep-icon ep-caret" aria-haspopup="menu" aria-expanded={menu} aria-label="เมนู" onClick={() => setMenu((m) => !m)}>
                ▾
              </button>
              {menu && (
                <div className="ep-menu" role="menu">
                  {!guided && (
                    <button role="menuitem" type="button" onClick={() => { setMenu(false); setConfirm('submit'); }}>
                      {handout ? 'ข้ามช่วงแจกเอกสาร' : 'ส่งตอนนี้ (ไปตอนถัดไป)'}
                    </button>
                  )}
                  <button role="menuitem" type="button" onClick={() => setScale((s) => Math.min(1.4, +(s + 0.1).toFixed(1)))}>
                    Zoom + (ขยายตัวอักษร)
                  </button>
                  <button role="menuitem" type="button" onClick={() => setScale((s) => Math.max(0.9, +(s - 0.1).toFixed(1)))}>
                    Zoom − (ย่อตัวอักษร)
                  </button>
                  <button role="menuitem" type="button" className="danger" onClick={() => { setMenu(false); setConfirm(guided ? 'finish' : 'quit'); }}>
                    {guided ? 'จบและดูสรุป' : 'ยุติการสอบ'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="ep-tools" aria-label="แถบเครื่องมือปากกา (จำลอง)">
          {['ย้าย', 'ปากกา', 'ไฮไลต์', 'ยางลบ'].map((t, i) => (
            <button
              key={t}
              type="button"
              className={`ep-tool ${i === 0 ? 'on' : ''}`}
              onClick={() => flash('ใน Exam Pod จริง เครื่องมือนี้ใช้กับ Apple Pencil (เขียน/ไฮไลต์/ลบบนหน้าจอ) — เว็บนี้ฝึกเฉพาะการพิมพ์')}
              aria-label={`${t} (จำลอง)`}
            >
              <span aria-hidden="true">{['✥', '✎', '▰', '⌫'][i]}</span>
            </button>
          ))}
          <span className="ep-dot" aria-hidden="true" />
          <span className="ep-sec">
            {guided ? `${section.title}` : `ตอน ${attempt.sectionIndex + 1}/${set.sections.length} · ${section.title}`}
          </span>
        </div>
        {!guided && (
          <ol className="rail" aria-label="ความคืบหน้าแต่ละตอน">
            {set.sections.map((s, i) => (
              <li key={s.id} className={i < attempt.sectionIndex ? 'done' : i === attempt.sectionIndex ? 'current' : ''} style={{ flexGrow: s.minutes }}>
                <span className="sr-only">{s.title}</span>
              </li>
            ))}
          </ol>
        )}
        {guided && (
          <nav className="ep-sections" aria-label="ตอน">
            {set.sections.map((s, i) => (
              <button key={s.id} type="button" className={i === view ? 'on' : ''} aria-current={i === view ? 'step' : undefined} onClick={() => { setView(i); setQi(0); window.scrollTo(0, 0); }}>
                {s.kind === 'handout' ? 'เอกสาร' : `ตอน ${sectionNumber(set, i)}`}
              </button>
            ))}
          </nav>
        )}
      </header>

      <div aria-live="assertive" className="sr-only">
        {warning ? 'เหลือเวลา 1 นาที' : ''}
      </div>
      {(toast || warning) && (
        <div className={`toast ${warning ? 'toast-warn' : ''}`} role="status">
          {warning ? 'เหลือเวลาไม่ถึง 1 นาที — อย่าลืมกด Save' : toast}
        </div>
      )}

      {handout ? (
        <main className="handout" id="main">
          <div className="handout-card">
            <p className="eyebrow">ช่วงแจกเอกสาร print-out</p>
            <h1>ห้ามแตะเอกสาร</h1>
            <p>วางเอกสารคว่ำไว้บนโต๊ะ รอจนกว่าจะเริ่มตอนถัดไป</p>
            {guided ? (
              <>
                <p className="muted">ในการสอบจริงช่วงนี้ยาว {section.minutes} นาที ใช้เวลานี้หายใจลึก ๆ และทบทวนโครงคำตอบการอ่าน paper</p>
                <button type="button" className="btn btn-primary" onClick={() => { setView(view + 1); setQi(0); }}>
                  ไปตอนอ่านงานวิจัย →
                </button>
              </>
            ) : (
              <div className="handout-clock" aria-hidden="true">
                {hms(remaining).slice(3)}
              </div>
            )}
          </div>
        </main>
      ) : (
        <main className={`ep-body ${section.paper ? 'with-paper' : ''}`} id="main">
          {section.paper && (
            <aside className={`paper-pane ${paperOpen ? '' : 'collapsed'}`} aria-label="เอกสาร print-out">
              <button type="button" className="btn btn-ghost btn-sm paper-toggle" aria-expanded={paperOpen} onClick={() => setPaperOpen((v) => !v)}>
                {paperOpen ? 'ซ่อนเอกสาร' : 'แสดงเอกสาร print-out'}
              </button>
              {paperOpen && <PaperView paper={section.paper} />}
            </aside>
          )}
          {q && (
            <article className="ep-card" aria-labelledby={`epq-${q.id}`}>
              <header className="ep-card-head">
                <button
                  type="button"
                  className={`ep-star ${attempt.starred?.[q.id] ? 'on' : ''}`}
                  aria-pressed={!!attempt.starred?.[q.id]}
                  aria-label="ติดดาวข้อนี้ไว้กลับมาดู"
                  onClick={() => patch((a) => ({ starred: { ...a.starred, [q.id]: !a.starred?.[q.id] } }))}
                >
                  {Icon.star(!!attempt.starred?.[q.id])}
                </button>
                <h1 id={`epq-${q.id}`} className="ep-qlabel">
                  QUESTION {qi + 1}
                  <span className="sr-only"> (ข้อ {num}.{qi + 1})</span>
                </h1>
                <span className="ep-status" aria-live="polite">
                  {isSaved ? <span className="ok">✓ Saved</span> : dirty ? <span className="warn">ยังไม่ได้ Save</span> : null}
                </span>
                <div className="ep-card-actions">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAppealOpen(true)}>
                    Appeal
                  </button>
                  <button type="button" className="btn btn-sm ep-save" onClick={saveCurrent}>
                    Save
                  </button>
                </div>
              </header>

              <div className="ep-group">
                <h2>
                  Group {num} – {section.title.replace(/^(ตอนที่|Part)\s*\d+\s*·\s*/, '')}
                </h2>
              </div>
              {section.stem && qi === 0 && (
                <div className="stem">
                  <RichText text={section.stem} />
                </div>
              )}
              {section.stem && qi > 0 && (
                <details className="stem-details">
                  <summary>ดูโจทย์ scenario ของตอนนี้อีกครั้ง</summary>
                  <RichText text={section.stem} />
                </details>
              )}

              <div className="ep-q">
                <div className="q-head">
                  <span className="q-num">ข้อ {num}.{qi + 1}</span>
                  <span className="q-pts">{q.points} คะแนน</span>
                  <span className="obj-tag" title={objectives[q.objective].full}>
                    Obj {q.objective}
                  </span>
                </div>
                <RichText text={q.prompt} className="q-prompt" />
                <label htmlFor={`ep-a-${q.id}`} className="sr-only">
                  คำตอบ
                </label>
                <textarea
                  id={`ep-a-${q.id}`}
                  className="answer-input ep-input"
                  style={{ minHeight: 220 + (extra[q.id] ?? 0) }}
                  value={answer}
                  placeholder="พิมพ์คำตอบที่นี่…"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  onChange={(e) => patch((a) => ({ answers: { ...a.answers, [q.id]: e.target.value } }))}
                />
                <div className="ep-under">
                  <ConfidencePicker
                    id={q.id}
                    value={attempt.confidence?.[q.id]}
                    onChange={(c: Confidence) => patch((a) => ({ confidence: { ...a.confidence, [q.id]: c } }))}
                  />
                  <button type="button" className="ep-addspace" onClick={() => setExtra((x) => ({ ...x, [q.id]: (x[q.id] ?? 0) + 160 }))}>
                    Add Space
                  </button>
                </div>
              </div>

              {guided && (
                <HelpPanel
                  question={q}
                  level={helpLevel}
                  answer={answer}
                  checked={attempt.checks[q.id] ?? []}
                  onLevel={(l) => patch((a) => ({ help: { ...a.help, [q.id]: Math.max(a.help?.[q.id] ?? 0, l) } }))}
                  onToggle={(i) => patch((a) => ({ checks: { ...a.checks, [q.id]: toggleIn(a.checks[q.id], i) } }))}
                  lang={set.language ?? 'th'}
                  stem={section.stem}
                  paper={section.paper}
                  ai={attempt.ai?.[q.id]}
                  onAi={(r) => patch((a) => ({ ai: { ...a.ai, [q.id]: r }, checks: { ...a.checks, [q.id]: r.met } }))}
                  onQuick={(met) => patch((a) => ({ checks: { ...a.checks, [q.id]: met } }))}
                />
              )}

              <nav className="ep-foot" aria-label="เลื่อนข้อ">
                <button type="button" className="btn btn-ghost" disabled={qi <= 0 && !canPrevSection} onClick={() => (qi > 0 ? go(qi - 1) : (setView(view - 1), setQi(0)))}>
                  ‹ ก่อนหน้า
                </button>
                {qi < qs.length - 1 ? (
                  <button type="button" className="btn btn-primary ep-primary" onClick={() => { if (dirty) saveCurrent(); go(qi + 1); }}>
                    {dirty ? 'Save และไปข้อถัดไป ›' : 'ข้อถัดไป ›'}
                  </button>
                ) : guided ? (
                  canNextSection ? (
                    <button type="button" className="btn btn-primary ep-primary" onClick={() => { if (dirty) saveCurrent(); setView(view + 1); setQi(0); window.scrollTo(0, 0); }}>
                      ตอนถัดไป ›
                    </button>
                  ) : (
                    <button type="button" className="btn btn-primary ep-primary" onClick={() => setConfirm('finish')}>
                      จบและดูสรุป
                    </button>
                  )
                ) : (
                  <button type="button" className="btn btn-primary ep-primary" onClick={() => { if (dirty) saveCurrent(); setConfirm('submit'); }}>
                    ส่งตอนนี้
                  </button>
                )}
              </nav>
            </article>
          )}
        </main>
      )}

      {/* Dashboard */}
      {dash && (
        <div className="ep-modal-bg" onClick={() => setDash(false)}>
          <div className="ep-modal" role="dialog" aria-modal="true" aria-labelledby="dash-h" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.key === 'Escape' && setDash(false)}>
            <div className="ep-modal-head">
              <h2 id="dash-h">Dashboard</h2>
              <button type="button" className="ep-icon" onClick={() => setDash(false)} aria-label="ปิด" autoFocus>
                ✕
              </button>
            </div>
            <div className="ep-grid">
              {qs.map((x, i) => {
                const done = (attempt.saved?.[x.id] ?? '').trim() !== '';
                return (
                  <button
                    key={x.id}
                    type="button"
                    className={`ep-cell ${done ? 'done' : ''} ${i === qi ? 'cur' : ''}`}
                    onClick={() => { go(i); setDash(false); }}
                    aria-label={`ข้อ ${i + 1}${done ? ' saved แล้ว' : ' ยังไม่ save'}${attempt.starred?.[x.id] ? ' ติดดาว' : ''}`}
                  >
                    {i + 1}
                    {attempt.starred?.[x.id] && <span className="ep-cell-star">★</span>}
                  </button>
                );
              })}
            </div>
            <p className="ep-modal-foot">
              {qs.length} total | {completed} completed | {starred} starred
            </p>
          </div>
        </div>
      )}

      {/* Appeal */}
      <ConfirmDialog
        open={appealOpen}
        title="Appeal (บันทึกข้อสงสัยเกี่ยวกับโจทย์)"
        confirmLabel="บันทึก"
        onCancel={() => setAppealOpen(false)}
        onConfirm={() => setAppealOpen(false)}
      >
        <p className="small">ในการสอบจริงใช้แจ้งว่าโจทย์ข้อนี้มีปัญหา/กำกวม ที่นี่จะเก็บไว้ดูตอนสรุปผล</p>
        {q && (
          <textarea
            className="answer-input"
            style={{ minHeight: 100 }}
            aria-label="ข้อความ appeal"
            value={attempt.appeals?.[q.id] ?? ''}
            onChange={(e) => patch((a) => ({ appeals: { ...a.appeals, [q.id]: e.target.value } }))}
          />
        )}
      </ConfirmDialog>

      <ConfirmDialog
        open={confirm === 'submit'}
        title={handout ? 'ข้ามช่วงแจกเอกสาร?' : 'ส่งตอนนี้?'}
        confirmLabel={handout ? 'ข้ามไปตอนถัดไป' : 'ส่งและไปตอนถัดไป'}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          update((a) => advance(a, set, Date.now(), true));
        }}
      >
        {handout ? (
          <p>ในการสอบจริงต้องรอจนหมดเวลา แต่ในเว็บฝึกนี้ข้ามได้</p>
        ) : (
          <>
            <p>
              Saved แล้ว <strong>{completed}/{qs.length}</strong> ข้อ · เวลาที่เหลือ <strong>{hms(remaining)}</strong>
            </p>
            <p>
              ส่งแล้ว<strong>กลับมาแก้ตอนนี้ไม่ได้อีก</strong>
            </p>
          </>
        )}
      </ConfirmDialog>
      <ConfirmDialog
        open={confirm === 'quit'}
        title="ยุติการสอบทั้งหมด?"
        confirmLabel="ยุติและดูสรุป"
        tone="danger"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          update((a) => {
            let x = a;
            while (!x.finishedAt) x = advance(x, set, Date.now(), true);
            return x;
          });
        }}
      >
        <p>ทุกตอนที่เหลือจะถูกล็อกทันที แล้วไปหน้าสรุปผล</p>
      </ConfirmDialog>
      <ConfirmDialog
        open={confirm === 'finish'}
        title="จบโหมดเรียนรู้และดูสรุป?"
        confirmLabel="ดูสรุป"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          patch(() => ({ finishedAt: Date.now(), sectionIndex: set.sections.length }));
        }}
      >
        <p>ข้อที่เปิดเฉลยดูแล้วจะถูกทำเครื่องหมายไว้ในหน้าสรุป</p>
      </ConfirmDialog>
    </div>
  );
}
