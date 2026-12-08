import { useCallback, useEffect, useRef, useState } from 'react';
import { getSet, sectionNumber } from '../data';
import { type Attempt, useAttempt } from '../lib/storage';
import { formatClock, navigate } from '../lib/router';
import { objectives } from '../lib/objectives';
import type { ExamSet } from '../types';
import { RichText } from '../components/RichText';
import { PaperView } from '../components/PaperView';
import { AnswerBox } from '../components/AnswerBox';
import { ConfirmDialog } from '../components/ConfirmDialog';

const WARN_MS = 60_000;

/**
 * Move past every section whose time is up. `manual` = user pressed "ส่งตอนนี้":
 * the next section starts now. Auto-expiry chains from the previous end time, so a
 * closed tab keeps "real" exam time running, just like the real thing.
 */
export function advance(a: Attempt, set: ExamSet, now: number, manual: boolean): Attempt {
  const next = { ...a, sectionUsedMs: { ...a.sectionUsedMs } };
  let first = true;
  while (next.sectionIndex < set.sections.length && (manual && first ? true : now >= next.sectionEndsAt)) {
    const cur = set.sections[next.sectionIndex];
    const startedAt = next.sectionEndsAt - cur.minutes * 60_000;
    const endAt = manual && first ? now : next.sectionEndsAt;
    next.sectionUsedMs[cur.id] = Math.max(0, endAt - startedAt);
    next.sectionIndex += 1;
    const nxt = set.sections[next.sectionIndex];
    if (nxt) next.sectionEndsAt = endAt + nxt.minutes * 60_000;
    first = false;
  }
  if (next.sectionIndex >= set.sections.length) next.finishedAt = next.finishedAt ?? now;
  return next;
}

export function ExamRunner({ attemptId }: { attemptId: string }) {
  const [attempt, update] = useAttempt(attemptId);
  const set = attempt ? getSet(attempt.setId) : undefined;
  const [now, setNow] = useState(() => Date.now());
  const [confirm, setConfirm] = useState<'submit' | 'quit' | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [warned, setWarned] = useState<string | null>(null);
  const [showPaper, setShowPaper] = useState(true);
  const lastIndex = useRef(attempt?.sectionIndex ?? 0);

  // clock
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);

  // auto-advance on expiry (also catches up after a refresh)
  useEffect(() => {
    if (!attempt || !set || attempt.finishedAt) return;
    if (now >= attempt.sectionEndsAt) update((a) => advance(a, set, now, false));
  }, [now, attempt, set, update]);

  // announce section change
  useEffect(() => {
    if (!attempt || !set) return;
    if (attempt.sectionIndex !== lastIndex.current) {
      const prev = set.sections[lastIndex.current];
      lastIndex.current = attempt.sectionIndex;
      if (prev && !attempt.finishedAt) {
        setNotice(prev.kind === 'handout' ? 'เริ่มตอนถัดไปแล้ว — ใช้เอกสาร print-out ได้' : `${prev.title} — ส่งแล้วและล็อกคำตอบ ย้อนกลับไม่ได้`);
        const t = setTimeout(() => setNotice(null), 6000);
        window.scrollTo(0, 0);
        return () => clearTimeout(t);
      }
    }
  }, [attempt, set]);

  // finished → summary
  useEffect(() => {
    if (attempt?.finishedAt) navigate(`/review/${attempt.id}`);
  }, [attempt?.finishedAt, attempt?.id]);

  const section = attempt && set ? set.sections[attempt.sectionIndex] : undefined;
  const remaining = attempt ? attempt.sectionEndsAt - now : 0;
  const warning = remaining <= WARN_MS && remaining > 0;
  const critical = remaining <= 10_000;

  useEffect(() => {
    if (section && warning && warned !== section.id) setWarned(section.id);
  }, [warning, section, warned]);

  const setAnswer = useCallback(
    (qid: string, v: string) => update((a) => ({ ...a, answers: { ...a.answers, [qid]: v } })),
    [update],
  );

  if (!attempt || !set) {
    return (
      <main className="page narrow" id="main">
        <h1>ไม่พบการสอบนี้</h1>
        <a className="btn btn-primary" href="#/exam">เลือกชุดข้อสอบ</a>
      </main>
    );
  }
  if (!section) return null;

  const handout = section.kind === 'handout';
  const total = set.sections.length;

  return (
    <div className={`exam ${handout ? 'is-handout' : ''}`}>
      <header className="exam-bar" role="banner">
        <div className="exam-bar-inner">
          <div className="exam-where">
            <span className="exam-set">{set.title}</span>
            <span className="exam-sec">
              ตอน {attempt.sectionIndex + 1}/{total} · {section.title}
            </span>
          </div>
          <div
            className={`timer ${warning ? 'timer-warn' : ''} ${critical ? 'timer-crit' : ''}`}
            role="timer"
            aria-label={`เวลาที่เหลือ ${formatClock(remaining)}`}
          >
            <span className="timer-label">เหลือ</span>
            <span className="timer-value">{formatClock(remaining)}</span>
          </div>
          <div className="exam-actions">
            <button type="button" className="btn btn-primary" onClick={() => setConfirm('submit')}>
              {handout ? 'ข้ามช่วงนี้' : 'ส่งตอนนี้'}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirm('quit')}>
              ยุติการสอบ
            </button>
          </div>
        </div>
        <ol className="rail" aria-label="ความคืบหน้าแต่ละตอน">
          {set.sections.map((s, i) => (
            <li
              key={s.id}
              className={i < attempt.sectionIndex ? 'done' : i === attempt.sectionIndex ? 'current' : ''}
              style={{ flexGrow: s.minutes }}
              aria-current={i === attempt.sectionIndex ? 'step' : undefined}
              title={`${s.title} (${s.minutes} นาที)`}
            >
              <span className="sr-only">
                {s.title} {i < attempt.sectionIndex ? 'ล็อกแล้ว' : i === attempt.sectionIndex ? 'กำลังทำ' : 'ยังไม่ถึง'}
              </span>
            </li>
          ))}
        </ol>
      </header>

      <div aria-live="assertive" className="sr-only">
        {warned === section.id && warning ? 'เหลือเวลา 1 นาที' : ''}
      </div>
      {(notice || (warning && !handout)) && (
        <div className={`toast ${warning ? 'toast-warn' : ''}`} role="status">
          {warning && !handout ? 'เหลือเวลาไม่ถึง 1 นาที — คำตอบจะถูกล็อกเมื่อหมดเวลา' : notice}
        </div>
      )}

      {handout ? (
        <main className="handout" id="main">
          <div className="handout-card">
            <p className="eyebrow">ช่วงแจกเอกสาร print-out</p>
            <h1>ห้ามแตะเอกสาร</h1>
            <p>วางเอกสารคว่ำไว้บนโต๊ะ รอจนกว่าจะเริ่มตอนถัดไป</p>
            <div className="handout-clock" aria-hidden="true">
              {formatClock(remaining)}
            </div>
            <p className="muted">ตอนถัดไป: {set.sections[attempt.sectionIndex + 1]?.title}</p>
          </div>
        </main>
      ) : (
        <main className={`exam-body ${section.paper ? 'with-paper' : ''}`} id="main">
          {section.paper && (
            <aside className={`paper-pane ${showPaper ? '' : 'collapsed'}`} aria-label="เอกสาร print-out">
              <button
                type="button"
                className="btn btn-ghost btn-sm paper-toggle"
                aria-expanded={showPaper}
                onClick={() => setShowPaper((v) => !v)}
              >
                {showPaper ? 'ซ่อนเอกสาร' : 'แสดงเอกสาร print-out'}
              </button>
              {showPaper && <PaperView paper={section.paper} />}
            </aside>
          )}
          <div className="exam-questions">
            <h1 className="section-title">{section.title}</h1>
            {section.stem && (
              <div className="stem">
                <RichText text={section.stem} />
              </div>
            )}
            {section.questions.map((q, qi) => (
              <section key={q.id} className="q" aria-labelledby={`h-${q.id}`}>
                <header className="q-head">
                  <h2 id={`h-${q.id}`} className="q-num">
                    ข้อ {sectionNumber(set, attempt.sectionIndex)}.{qi + 1}
                  </h2>
                  <span className="q-pts">{q.points} คะแนน</span>
                  <span className="obj-tag" title={objectives[q.objective].full}>
                    Obj {q.objective}
                  </span>
                </header>
                <RichText text={q.prompt} className="q-prompt" />
                <AnswerBox
                  id={`a-${q.id}`}
                  label={`คำตอบข้อ ${sectionNumber(set, attempt.sectionIndex)}.${qi + 1}`}
                  value={attempt.answers[q.id] ?? ''}
                  onChange={(v) => setAnswer(q.id, v)}
                />
              </section>
            ))}
            <div className="exam-foot">
              <button type="button" className="btn btn-primary btn-lg" onClick={() => setConfirm('submit')}>
                ส่งตอนนี้และไปตอนถัดไป
              </button>
            </div>
          </div>
        </main>
      )}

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
          <p>
            เวลาที่เหลือ <strong>{formatClock(remaining)}</strong> จะไม่ถูกนำไปใช้ต่อ และ<strong>กลับมาแก้ตอนนี้ไม่ได้อีก</strong>
          </p>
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
    </div>
  );
}
