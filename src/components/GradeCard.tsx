import type { ReactNode } from 'react';
import type { Question } from '../types';
import type { AiResult } from '../lib/aiGrade';
import { highlightSegments, keywordHits } from '../lib/keywords';
import { objectives } from '../lib/objectives';
import { RichText } from './RichText';

interface Props {
  number: string;
  question: Question;
  answer: string;
  checked: number[];
  onToggle: (index: number) => void;
  ai?: AiResult;
  actions?: ReactNode;
}

/** My answer vs model answer + rubric self-scoring + keyword coverage. */
export function GradeCard({ number, question: q, answer, checked, onToggle, ai, actions }: Props) {
  const hits = keywordHits(answer, q.keywords);
  const score = q.rubric.reduce((a, r, i) => a + (checked.includes(i) ? r.points : 0), 0);
  const segs = highlightSegments(answer, q.keywords);
  return (
    <section className="grade" aria-labelledby={`g-${q.id}`}>
      <header className="grade-head">
        <h3 id={`g-${q.id}`}>
          <span className="qnum">{number}</span>
          <span className="obj-tag">Obj {q.objective} · {objectives[q.objective].short}</span>
        </h3>
        <span className="score-pill" aria-label={`ได้ ${score} จาก ${q.points} คะแนน`}>
          {score}/{q.points}
        </span>
      </header>
      <RichText text={q.prompt} className="grade-prompt" />

      <div className="grade-cols">
        <div>
          <h4 className="eyebrow">คำตอบของฉัน</h4>
          <div className="my-answer">
            {answer.trim() ? (
              segs.map((s, i) => (s.hit ? <mark key={i}>{s.text}</mark> : <span key={i}>{s.text}</span>))
            ) : (
              <span className="muted">ไม่ได้ตอบ</span>
            )}
          </div>
          <h4 className="eyebrow">Keyword จากเฉลย</h4>
          <ul className="kw-list" aria-label="keyword ที่พบและไม่พบในคำตอบ">
            {hits.map((h) => (
              <li key={h.keyword} className={h.found ? 'kw kw-hit' : 'kw kw-miss'}>
                <span aria-hidden="true">{h.found ? '✓' : '–'}</span> {h.keyword}
                <span className="sr-only">{h.found ? ' (มีในคำตอบ)' : ' (ไม่มีในคำตอบ)'}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="eyebrow">เฉลยตัวอย่าง</h4>
          <RichText text={q.modelAnswer} className="model-answer" />
        </div>
      </div>

      {actions && <div className="grade-actions">{actions}</div>}
      {ai && (
        <div className="ai-feedback" role="note">
          <p className="eyebrow">AI feedback</p>
          <p>{ai.feedback}</p>
        </div>
      )}

      <fieldset className="rubric">
        <legend className="eyebrow">Rubric · ติ๊กประเด็นที่คำตอบของคุณมี</legend>
        {q.rubric.map((r, i) => (
          <label key={i} className="rubric-item">
            <input type="checkbox" checked={checked.includes(i)} onChange={() => onToggle(i)} />
            <span className="rubric-text">
              {r.text}
              {ai?.reasons[i] && (
                <span className={`ai-reason ${ai.met.includes(i) ? 'ok' : 'no'}`}>
                  AI: {ai.met.includes(i) ? '✓' : '✗'} {ai.reasons[i]}
                </span>
              )}
            </span>
            <span className="rubric-pts">{r.points}</span>
          </label>
        ))}
      </fieldset>
    </section>
  );
}

export function toggleIn(list: number[] = [], i: number) {
  return list.includes(i) ? list.filter((x) => x !== i) : [...list, i];
}
