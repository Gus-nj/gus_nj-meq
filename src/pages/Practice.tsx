import { useEffect, useMemo, useState } from 'react';
import { allQuestions, examSets } from '../data';
import { emptyPractice, listAttempts, type PracticeState, useStored } from '../lib/storage';
import { AiGradeButtons, AiKeySettings } from '../components/AiControls';
import { scaffolds } from '../lib/scaffolds';
import { objectives, practiceTopics } from '../lib/objectives';
import { formatClock } from '../lib/router';
import { questionScore } from '../lib/scoring';
import { RichText } from '../components/RichText';
import { PaperView } from '../components/PaperView';
import { AnswerBox } from '../components/AnswerBox';
import { GradeCard, toggleIn } from '../components/GradeCard';

function PracticeTimer({ seconds, resetKey }: { seconds: number; resetKey: string }) {
  const [left, setLeft] = useState(seconds * 1000);
  const [running, setRunning] = useState(true);
  useEffect(() => {
    setLeft(seconds * 1000);
    setRunning(true);
  }, [resetKey, seconds]);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((l) => Math.max(0, l - 250)), 250);
    return () => clearInterval(t);
  }, [running]);
  const warn = left <= 60_000;
  return (
    <div className={`timer timer-sm ${warn ? 'timer-warn' : ''} ${left === 0 ? 'timer-crit' : ''}`} role="timer" aria-label={`เวลาที่เหลือ ${formatClock(left)}`}>
      <span className="timer-value">{left === 0 ? 'หมดเวลา' : formatClock(left)}</span>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRunning((r) => !r)} disabled={left === 0}>
        {running ? 'หยุด' : 'เดินต่อ'}
      </button>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setLeft(seconds * 1000); setRunning(true); }}>
        เริ่มใหม่
      </button>
    </div>
  );
}

export function Practice({ query }: { query: URLSearchParams }) {
  const objParam = Number(query.get('obj'));
  const initialTopics = objParam ? practiceTopics.filter((t) => t.objectives.includes(objParam as never)).map((t) => t.id) : [];
  const [topics, setTopics] = useStored<string[]>('practice.topics', initialTopics);
  const [setFilter, setSetFilter] = useStored<string>('practice.set', 'all');
  const [timerOn, setTimerOn] = useStored<boolean>('practice.timer', false);
  const [index, setIndex] = useStored<number>('practice.index', 0);
  const [state, setState] = useStored<PracticeState>('practice.state', emptyPractice);
  const [only, setOnly] = useStored<'all' | 'missed'>('practice.only', 'all');
  const [lang, setLang] = useStored<'all' | 'th' | 'en'>('practice.lang', 'all');
  const [hint, setHint] = useState<string | null>(null);

  // mistake bank: any question scored < 60% in an exam attempt or in practice
  const missed = useMemo(() => {
    const ids = new Set<string>();
    const consider = (checks: Record<string, number[]>) => {
      for (const r of allQuestions) {
        const c = checks[r.question.id];
        if (c && c.length >= 0 && r.question.id in checks && questionScore(r.question, c) / r.question.points < 0.6) ids.add(r.question.id);
      }
    };
    listAttempts().filter((a) => a.finishedAt).forEach((a) => consider(a.checks));
    consider(state.checks);
    return ids;
  }, [state.checks]);

  // deep link from summary page overrides stored topic choice once
  useEffect(() => {
    if (initialTopics.length) {
      setTopics(initialTopics);
      setIndex(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [objParam]);

  const list = useMemo(() => {
    const objs = new Set(practiceTopics.filter((t) => topics.includes(t.id)).flatMap((t) => t.objectives));
    return allQuestions.filter(
      (r) =>
        (topics.length === 0 || objs.has(r.question.objective)) &&
        (setFilter === 'all' || r.set.id === setFilter) &&
        (lang === 'all' || (r.set.language ?? 'th') === lang) &&
        (only === 'all' || missed.has(r.question.id)),
    );
  }, [topics, setFilter, lang, only, missed]);

  const i = Math.min(index, Math.max(0, list.length - 1));
  const cur = list[i];
  const toggleTopic = (id: string) => {
    setTopics((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]));
    setIndex(0);
  };
  const doneCount = list.filter((r) => state.revealed[r.question.id]).length;

  return (
    <main className="page" id="main">
      <p className="eyebrow">Practice mode</p>
      <h1>ฝึกรายหัวข้อ</h1>
      <p className="lede">ดึงข้อที่เกี่ยวข้องจากทุกชุดมาให้ทำทีละข้อ เปิดเฉลยได้ทันที นาฬิกาเปิด/ปิดได้ และไม่ล็อกคำตอบ</p>

      <AiKeySettings />
      <div className="filters">
        <fieldset className="chips">
          <legend className="eyebrow">หัวข้อ (ไม่เลือก = ทั้งหมด)</legend>
          {practiceTopics.map((t) => (
            <label key={t.id} className={`chip ${topics.includes(t.id) ? 'on' : ''}`}>
              <input type="checkbox" checked={topics.includes(t.id)} onChange={() => toggleTopic(t.id)} />
              {t.label}
              <span className="chip-hint">{t.hint}</span>
            </label>
          ))}
        </fieldset>
        <div className="filter-row">
          <label className="field">
            <span>ชุดข้อสอบ</span>
            <select
              value={setFilter}
              onChange={(e) => {
                setSetFilter(e.target.value);
                setIndex(0);
              }}
            >
              <option value="all">ทุกชุด</option>
              {examSets.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>ภาษา</span>
            <select value={lang} onChange={(e) => { setLang(e.target.value as 'all' | 'th' | 'en'); setIndex(0); }}>
              <option value="all">ทุกภาษา</option>
              <option value="th">ภาษาไทย</option>
              <option value="en">English</option>
            </select>
          </label>
          <label className="switch">
            <input type="checkbox" role="switch" checked={only === 'missed'} onChange={(e) => { setOnly(e.target.checked ? 'missed' : 'all'); setIndex(0); }} />
            <span>เฉพาะข้อที่เคยพลาด ({missed.size})</span>
          </label>
          <label className="switch">
            <input type="checkbox" role="switch" checked={timerOn} onChange={(e) => setTimerOn(e.target.checked)} />
            <span>จับเวลา (1.5 นาที/คะแนน)</span>
          </label>
          <span className="muted small">
            ดูเฉลยแล้ว {doneCount}/{list.length} ข้อ
          </span>
        </div>
      </div>

      {!cur ? (
        <p className="empty">ไม่มีข้อที่ตรงกับตัวกรอง</p>
      ) : (
        <article className="practice-card" aria-labelledby="pq">
          <header className="practice-head">
            <div>
              <p className="eyebrow">
                ข้อ {i + 1} จาก {list.length} · {cur.set.title}
              </p>
              <h2 id="pq" className="practice-title">
                {cur.section.title}
              </h2>
            </div>
            {timerOn && <PracticeTimer seconds={Math.round(cur.question.points * 90)} resetKey={cur.question.id} />}
          </header>

          {cur.section.stem && (
            <div className="stem">
              <RichText text={cur.section.stem} />
            </div>
          )}
          {cur.paperSection?.paper && (
            <details className="stem-details" open>
              <summary>เอกสาร print-out</summary>
              <PaperView paper={cur.paperSection.paper} />
            </details>
          )}

          <div className="q">
            <header className="q-head">
              <span className="q-pts">{cur.question.points} คะแนน</span>
              <span className="obj-tag" title={objectives[cur.question.objective].full}>
                Obj {cur.question.objective} · {objectives[cur.question.objective].short}
              </span>
            </header>
            <RichText text={cur.question.prompt} className="q-prompt" />
            <AnswerBox
              id={`p-${cur.question.id}`}
              label="คำตอบ"
              value={state.answers[cur.question.id] ?? ''}
              onChange={(v) => setState((s) => ({ ...s, answers: { ...s.answers, [cur.question.id]: v } }))}
            />
          </div>

          {state.revealed[cur.question.id] ? (
            <GradeCard
              number="เฉลย"
              question={cur.question}
              answer={state.answers[cur.question.id] ?? ''}
              checked={state.checks[cur.question.id] ?? []}
              onToggle={(k) => setState((s) => ({ ...s, checks: { ...s.checks, [cur.question.id]: toggleIn(s.checks[cur.question.id], k) } }))}
              ai={state.ai?.[cur.question.id]}
              actions={
                <AiGradeButtons
                  question={cur.question}
                  answer={state.answers[cur.question.id] ?? ''}
                  lang={cur.set.language ?? 'th'}
                  stem={cur.section.stem}
                  paper={cur.paperSection?.paper}
                  onResult={(r) => setState((s) => ({ ...s, ai: { ...s.ai, [cur.question.id]: r }, checks: { ...s.checks, [cur.question.id]: r.met } }))}
                  onQuick={(met) => setState((s) => ({ ...s, checks: { ...s.checks, [cur.question.id]: met } }))}
                />
              }
            />
          ) : (
            <div className="row">
            <button type="button" className="btn btn-ghost" aria-expanded={hint === cur.question.id} onClick={() => setHint(hint === cur.question.id ? null : cur.question.id)}>
              ดูโครงคำตอบ (คำใบ้)
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setState((s) => ({ ...s, revealed: { ...s.revealed, [cur.question.id]: true } }))}
            >
              ดูเฉลยและ rubric
            </button>
            </div>
          )}
          {hint === cur.question.id && !state.revealed[cur.question.id] && (
            <div className="help-box">
              <RichText text={scaffolds[cur.question.objective]} />
            </div>
          )}
          {state.revealed[cur.question.id] && (
            <p className="small muted">
              ได้ {questionScore(cur.question, state.checks[cur.question.id])}/{cur.question.points} คะแนน
            </p>
          )}

          <nav className="pager" aria-label="เลื่อนข้อ">
            <button type="button" className="btn btn-ghost" disabled={i === 0} onClick={() => setIndex(i - 1)}>
              ← ข้อก่อนหน้า
            </button>
            <button type="button" className="btn btn-primary" disabled={i >= list.length - 1} onClick={() => setIndex(i + 1)}>
              ข้อถัดไป →
            </button>
          </nav>
        </article>
      )}
      <p className="small">
        <button
          type="button"
          className="linklike"
          onClick={() => {
            if (window.confirm('ล้างคำตอบและคะแนนในโหมดฝึกทั้งหมด?')) setState(emptyPractice);
          }}
        >
          ล้างคำตอบโหมดฝึกทั้งหมด
        </button>
      </p>
    </main>
  );
}
