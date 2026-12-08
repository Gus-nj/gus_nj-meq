import type { Question } from '../types';
import { scaffolds, confidenceLabels, type Confidence } from '../lib/scaffolds';
import { RichText } from './RichText';
import { GradeCard } from './GradeCard';
import { AiGradeButtons } from './AiControls';
import type { AiResult } from '../lib/aiGrade';
import type { PaperAbstract } from '../types';

interface HelpProps {
  question: Question;
  level: number;
  answer: string;
  checked: number[];
  onLevel: (level: number) => void;
  onToggle: (i: number) => void;
  lang: 'th' | 'en';
  stem?: string;
  paper?: PaperAbstract;
  ai?: AiResult;
  onAi: (r: AiResult) => void;
  onQuick: (met: number[]) => void;
}

/** Guided-mode help, revealed step by step: 1 = answer structure, 2 = rubric points, 3 = full model answer. */
export function HelpPanel({ question: q, level, answer, checked, onLevel, onToggle, lang, stem, paper, ai, onAi, onQuick }: HelpProps) {
  return (
    <div className="help">
      <div className="help-actions" role="group" aria-label="ตัวช่วย">
        <span className="eyebrow">ตัวช่วย</span>
        <button type="button" className={`btn btn-sm ${level >= 1 ? 'btn-secondary' : 'btn-ghost'}`} onClick={() => onLevel(Math.max(level, 1))} aria-pressed={level >= 1}>
          1 · โครงคำตอบ
        </button>
        <button type="button" className={`btn btn-sm ${level >= 2 ? 'btn-secondary' : 'btn-ghost'}`} onClick={() => onLevel(Math.max(level, 2))} aria-pressed={level >= 2}>
          2 · ประเด็นที่ต้องมี
        </button>
        <button type="button" className={`btn btn-sm ${level >= 3 ? 'btn-secondary' : 'btn-ghost'}`} onClick={() => onLevel(3)} aria-pressed={level >= 3}>
          3 · ดูเฉลยเต็ม
        </button>
      </div>
      {level >= 1 && level < 3 && (
        <div className="help-box">
          <RichText text={scaffolds[q.objective]} />
          {level >= 2 && (
            <>
              <p className="eyebrow">ประเด็นที่ผู้ตรวจมองหา ({q.points} คะแนน)</p>
              <ul className="help-rubric">
                {q.rubric.map((r, i) => (
                  <li key={i}>
                    {r.text} <span className="muted">({r.points})</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
      {level >= 3 && (
        <GradeCard
          number="เฉลย"
          question={q}
          answer={answer}
          checked={checked}
          onToggle={onToggle}
          ai={ai}
          actions={<AiGradeButtons question={q} answer={answer} lang={lang} stem={stem} paper={paper} onResult={onAi} onQuick={onQuick} />}
        />
      )}
    </div>
  );
}

export function ConfidencePicker({ value, onChange, id }: { value?: Confidence; onChange: (c: Confidence) => void; id: string }) {
  return (
    <fieldset className="confidence">
      <legend className="sr-only">ความมั่นใจในคำตอบข้อนี้</legend>
      <span className="eyebrow" aria-hidden="true">
        ความมั่นใจ
      </span>
      {([3, 2, 1] as Confidence[]).map((c) => (
        <label key={c} className={`conf conf-${c} ${value === c ? 'on' : ''}`}>
          <input type="radio" name={`conf-${id}`} checked={value === c} onChange={() => onChange(c)} />
          {confidenceLabels[c]}
        </label>
      ))}
    </fieldset>
  );
}
