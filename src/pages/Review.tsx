import { getSet, sectionNumber } from '../data';
import { downloadFile, useAttempt } from '../lib/storage';
import { formatClock, formatDate } from '../lib/router';
import { objectives } from '../lib/objectives';
import { pct, summarize } from '../lib/scoring';
import { keywordHits } from '../lib/keywords';
import { GradeCard, toggleIn } from '../components/GradeCard';
import { RichText } from '../components/RichText';
import { PaperView } from '../components/PaperView';
import type { ExamSet } from '../types';
import type { Attempt } from '../lib/storage';
import { useState } from 'react';
import { AiGradeButtons, AiKeySettings, aiGradeMany } from '../components/AiControls';
import { describeAiError, getApiKey, quickCheck } from '../lib/aiGrade';
import { confidenceLabels } from '../lib/scaffolds';
import { questionScore } from '../lib/scoring';

function Bar({ got, max }: { got: number; max: number }) {
  const p = pct(got, max);
  return (
    <div className="bar" role="img" aria-label={`${p}%`}>
      <span className={p < 60 ? 'bar-fill low' : 'bar-fill'} style={{ width: `${p}%` }} />
    </div>
  );
}

function toMarkdown(set: ExamSet, a: Attempt) {
  const lines = [`# ${set.title} — คำตอบของฉัน`, `เริ่มสอบ: ${formatDate(a.startedAt)}`, ''];
  set.sections.forEach((s, si) => {
    if (!s.questions.length) return;
    lines.push(`## ${s.title}`, '');
    s.questions.forEach((q, qi) => {
      lines.push(`### ข้อ ${sectionNumber(set, si)}.${qi + 1} (Obj ${q.objective}, ${q.points} คะแนน)`, q.prompt, '', '**คำตอบของฉัน**', a.answers[q.id]?.trim() || '_ไม่ได้ตอบ_', '', '**เฉลยตัวอย่าง**', q.modelAnswer, '');
      lines.push('**Rubric**', ...q.rubric.map((r, i) => `- [${(a.checks[q.id] ?? []).includes(i) ? 'x' : ' '}] ${r.text} (${r.points})`), '');
    });
  });
  return lines.join('\n');
}

export function Review({ attemptId }: { attemptId: string }) {
  const [attempt, update] = useAttempt(attemptId);
  const set = attempt ? getSet(attempt.setId) : undefined;
  const [, setHasKey] = useState(!!getApiKey());
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [aiErr, setAiErr] = useState<string | null>(null);
  if (!attempt || !set) {
    return (
      <main className="page narrow" id="main">
        <h1>ไม่พบผลการสอบ</h1>
        <a href="#/">หน้าแรก</a>
      </main>
    );
  }
  if (!attempt.finishedAt) {
    return (
      <main className="page narrow" id="main">
        <h1>การสอบนี้ยังไม่จบ</h1>
        <a className="btn btn-primary" href={`#/attempt/${attempt.id}`}>
          กลับไปทำต่อ
        </a>
      </main>
    );
  }

  const sum = summarize(set, attempt.checks);
  const weak = sum.byObjective.filter((o) => pct(o.got, o.max) < 60);
  const missingKw = set.sections
    .flatMap((s) => s.questions)
    .flatMap((q) => keywordHits(attempt.answers[q.id] ?? '', q.keywords).filter((h) => !h.found).map((h) => h.keyword));
  const stamp = new Date(attempt.startedAt).toISOString().slice(0, 10);
  const lang = set.language ?? 'th';
  const jobs = set.sections.flatMap((s) =>
    s.questions.map((question) => ({ question, answer: attempt.answers[question.id] ?? '', stem: s.stem, paper: s.paper })),
  );
  const gradeAll = async () => {
    setAiErr(null);
    setProgress({ done: 0, total: jobs.length });
    try {
      await aiGradeMany(
        jobs,
        lang,
        (qid, r) => update((a) => ({ ...a, ai: { ...a.ai, [qid]: r }, checks: { ...a.checks, [qid]: r.met } })),
        (done) => setProgress({ done, total: jobs.length }),
      );
    } catch (e) {
      setAiErr(describeAiError(e));
    } finally {
      setProgress(null);
    }
  };
  const quickAll = () =>
    update((a) => ({ ...a, checks: Object.fromEntries(jobs.map((j) => [j.question.id, quickCheck(j.question, j.answer)])) }));
  // calibration: confident answers that scored < 60%, and help usage
  const allQs = set.sections.flatMap((s) => s.questions);
  const blindSpots = allQs.filter(
    (q) => attempt.confidence?.[q.id] === 3 && (attempt.checks[q.id] ?? []).length > 0 && questionScore(q, attempt.checks[q.id]) / q.points < 0.6,
  );
  const unsure = allQs.filter((q) => (attempt.confidence?.[q.id] ?? 3) < 3);
  const helped = allQs.filter((q) => (attempt.help?.[q.id] ?? 0) >= 3).length;
  const appeals = allQs.filter((q) => attempt.appeals?.[q.id]?.trim());

  return (
    <main className="page" id="main">
      <p className="eyebrow">สรุปผลการสอบ</p>
      <h1>{set.title}</h1>
      <p className="lede">
        สอบเมื่อ {formatDate(attempt.startedAt)} · ให้คะแนนตัวเองด้วยการติ๊ก rubric ใต้แต่ละข้อ คะแนนด้านล่างคำนวณใหม่ทันที
      </p>

      <div className="summary">
        <div className="summary-score">
          <span className="big">{sum.got}</span>
          <span className="of">/ {sum.max}</span>
          <span className="pct">{pct(sum.got, sum.max)}%</span>
          <span className="muted small">
            ตรวจแล้ว {sum.graded}/{sum.totalQuestions} ข้อ
          </span>
        </div>
        <div className="summary-actions">
          <button type="button" className="btn btn-ghost" onClick={() => downloadFile(`meq-${set.id}-${stamp}.md`, toMarkdown(set, attempt), 'text/markdown')}>
            Export (.md)
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => downloadFile(`meq-${set.id}-${stamp}.json`, JSON.stringify({ set: set.id, attempt }, null, 2), 'application/json')}
          >
            Export (.json)
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
            พิมพ์
          </button>
        </div>
      </div>

      <section className="ai-panel" aria-labelledby="ai-h">
        <h2 id="ai-h" className="sr-only">ตรวจอัตโนมัติ</h2>
        <AiKeySettings onChange={setHasKey} />
        <div className="row">
          <button type="button" className="btn btn-ai" disabled={!!progress || !getApiKey()} onClick={gradeAll}>
            {progress ? `AI กำลังตรวจ ${progress.done}/${progress.total}…` : 'ให้ AI ตรวจทั้งชุด'}
          </button>
          <button type="button" className="btn btn-ghost" disabled={!!progress} onClick={quickAll}>
            ตรวจเร็วทั้งชุด (keyword)
          </button>
          {aiErr && (
            <span className="small err" role="alert">
              {aiErr}
            </span>
          )}
        </div>
        <p className="small muted">ผลจาก AI/ตรวจเร็วจะติ๊ก rubric ให้อัตโนมัติ คุณยังแก้ติ๊กเองได้ทุกข้อ</p>
      </section>

      <div className="summary-grid">
        <section aria-labelledby="by-sec">
          <h2 id="by-sec">คะแนนรายตอน</h2>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">ตอน</th>
                <th scope="col" className="num">
                  ใช้เวลา
                </th>
                <th scope="col" className="num">
                  คะแนน
                </th>
                <th scope="col" className="bar-col">
                  <span className="sr-only">สัดส่วน</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {sum.bySection.map((s) => (
                <tr key={s.id}>
                  <td>{s.title}</td>
                  <td className="num">{attempt.sectionUsedMs[s.id] != null ? formatClock(attempt.sectionUsedMs[s.id]) : '—'}</td>
                  <td className="num">
                    {s.got}/{s.max}
                  </td>
                  <td className="bar-col">
                    <Bar got={s.got} max={s.max} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section aria-labelledby="by-obj">
          <h2 id="by-obj">คะแนนราย objective</h2>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Objective</th>
                <th scope="col" className="num">
                  คะแนน
                </th>
                <th scope="col" className="bar-col">
                  <span className="sr-only">สัดส่วน</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {sum.byObjective.map((o) => (
                <tr key={o.objective}>
                  <td>
                    <strong>{o.objective}.</strong> {objectives[o.objective].short}
                  </td>
                  <td className="num">
                    {o.got}/{o.max}
                  </td>
                  <td className="bar-col">
                    <Bar got={o.got} max={o.max} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <section className="weak" aria-labelledby="weak-h">
        <h2 id="weak-h">จุดที่ควรทบทวน</h2>
        {sum.graded === 0 ? (
          <p className="muted">ติ๊ก rubric ใต้แต่ละข้อก่อน แล้วระบบจะชี้ objective ที่ได้ต่ำกว่า 60%</p>
        ) : weak.length ? (
          <ul>
            {weak.map((o) => (
              <li key={o.objective}>
                <strong>Objective {o.objective}</strong> — {objectives[o.objective].full} ({pct(o.got, o.max)}%){' '}
                <a href={`#/practice?obj=${o.objective}`}>ฝึกเพิ่ม →</a>
              </li>
            ))}
          </ul>
        ) : (
          <p>ทุก objective ได้ ≥ 60% แล้ว</p>
        )}
        {missingKw.length > 0 && (
          <p className="small muted">
            Keyword ที่ไม่มีในคำตอบ {missingKw.length} คำ เช่น {Array.from(new Set(missingKw)).slice(0, 8).join(', ')}
          </p>
        )}
      </section>

      {(blindSpots.length > 0 || unsure.length > 0 || helped > 0 || appeals.length > 0) && (
        <section className="insights" aria-labelledby="ins-h">
          <h2 id="ins-h">มองย้อนการเรียนรู้</h2>
          {attempt.mode === 'guided' && <p>โหมดเรียนรู้: เปิดเฉลยเต็มระหว่างทำ {helped} ข้อ</p>}
          {blindSpots.length > 0 && (
            <p>
              <strong>มั่นใจแต่ได้ต่ำกว่า 60%</strong> (จุดบอดที่ต้องระวังที่สุด): {blindSpots.map((q) => q.id.replace(/^s\d+-q/, 'ข้อ ')).join(', ')}
            </p>
          )}
          {unsure.length > 0 && (
            <p>
              ข้อที่ตอบว่า {confidenceLabels[2]}/{confidenceLabels[1]}: {unsure.map((q) => q.id.replace(/^s\d+-q/, 'ข้อ ')).join(', ')}
            </p>
          )}
          {appeals.length > 0 && (
            <ul>
              {appeals.map((q) => (
                <li key={q.id}>
                  Appeal {q.id.replace(/^s\d+-q/, 'ข้อ ')}: {attempt.appeals?.[q.id]}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {set.sections.map((s, si) =>
        s.questions.length ? (
          <section key={s.id} className="review-section" aria-labelledby={`rs-${s.id}`}>
            <h2 id={`rs-${s.id}`}>{s.title}</h2>
            {s.stem && (
              <details className="stem-details">
                <summary>ดูโจทย์ scenario ของตอนนี้</summary>
                <RichText text={s.stem} />
              </details>
            )}
            {s.paper && (
              <details className="stem-details">
                <summary>ดูเอกสาร print-out</summary>
                <PaperView paper={s.paper} />
              </details>
            )}
            {s.questions.map((q, qi) => (
              <GradeCard
                key={q.id}
                number={`ข้อ ${sectionNumber(set, si)}.${qi + 1}`}
                question={q}
                answer={attempt.answers[q.id] ?? ''}
                checked={attempt.checks[q.id] ?? []}
                onToggle={(i) => update((a) => ({ ...a, checks: { ...a.checks, [q.id]: toggleIn(a.checks[q.id], i) } }))}
                ai={attempt.ai?.[q.id]}
                actions={
                  <AiGradeButtons
                    question={q}
                    answer={attempt.answers[q.id] ?? ''}
                    lang={lang}
                    stem={s.stem}
                    paper={s.paper}
                    onResult={(r) => update((a) => ({ ...a, ai: { ...a.ai, [q.id]: r }, checks: { ...a.checks, [q.id]: r.met } }))}
                    onQuick={(met) => update((a) => ({ ...a, checks: { ...a.checks, [q.id]: met } }))}
                  />
                }
              />
            ))}
          </section>
        ) : null,
      )}
    </main>
  );
}
