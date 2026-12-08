import { useState } from 'react';
import type { PaperAbstract, Question } from '../types';
import { AI_MODEL, aiGrade, describeAiError, getApiKey, quickCheck, setApiKey, type AiResult } from '../lib/aiGrade';

/** API key settings — stored only in this browser's localStorage. */
export function AiKeySettings({ onChange }: { onChange?: (hasKey: boolean) => void }) {
  const [key, setKey] = useState(getApiKey);
  const [draft, setDraft] = useState('');
  const has = !!key;
  return (
    <details className="ai-settings" open={!has}>
      <summary>
        <span className="ai-badge">AI</span> ตรวจอัตโนมัติด้วย Claude {has ? '· เชื่อมต่อแล้ว' : '· ยังไม่ได้ตั้งค่า'}
      </summary>
      <div className="ai-settings-body">
        <p className="small">
          ใช้ Anthropic API key ของคุณเอง (สร้างได้ที่ console.anthropic.com) key จะเก็บไว้ใน<strong>เบราว์เซอร์เครื่องนี้เท่านั้น</strong> และส่งตรงไปที่ api.anthropic.com
          ตอนตรวจ ไม่ผ่านเซิร์ฟเวอร์อื่น · โมเดล {AI_MODEL} · ค่าใช้จ่ายประมาณ 1–2 เซนต์ต่อข้อ คิดกับบัญชีของ key นั้น
        </p>
        {has ? (
          <div className="row">
            <span className="mono small">sk-…{key.slice(-4)}</span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setApiKey('');
                setKey('');
                onChange?.(false);
              }}
            >
              ลบ key ออกจากเครื่องนี้
            </button>
          </div>
        ) : (
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              const k = draft.trim();
              if (!k) return;
              setApiKey(k);
              setKey(k);
              setDraft('');
              onChange?.(true);
            }}
          >
            <label className="sr-only" htmlFor="ai-key">
              Anthropic API key
            </label>
            <input id="ai-key" className="field-input" type="password" autoComplete="off" placeholder="sk-ant-…" value={draft} onChange={(e) => setDraft(e.target.value)} />
            <button type="submit" className="btn btn-primary btn-sm">
              บันทึก key
            </button>
          </form>
        )}
        <p className="small muted">ไม่มี key ก็ใช้ “ตรวจเร็ว” ได้ (เทียบ keyword ในเครื่อง ไม่ต้องใช้อินเทอร์เน็ต แต่แม่นน้อยกว่า)</p>
      </div>
    </details>
  );
}

interface GradeBtnProps {
  question: Question;
  answer: string;
  lang: 'th' | 'en';
  stem?: string;
  paper?: PaperAbstract;
  onResult: (r: AiResult) => void;
  onQuick: (met: number[]) => void;
}

/** Per-question buttons: AI grade (needs key) + offline quick check. */
export function AiGradeButtons({ question, answer, lang, stem, paper, onResult, onQuick }: GradeBtnProps) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const key = getApiKey();
  return (
    <div className="ai-btns">
      <button
        type="button"
        className="btn btn-sm btn-ai"
        disabled={busy || !key}
        title={key ? undefined : 'ตั้งค่า API key ก่อน'}
        onClick={async () => {
          setBusy(true);
          setErr(null);
          try {
            onResult(await aiGrade({ apiKey: key, question, answer, lang, stem, paper }));
          } catch (e) {
            setErr(describeAiError(e));
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? 'AI กำลังตรวจ…' : 'ให้ AI ตรวจข้อนี้'}
      </button>
      <button type="button" className="btn btn-sm btn-ghost" onClick={() => onQuick(quickCheck(question, answer))}>
        ตรวจเร็ว (keyword)
      </button>
      {!key && <span className="small muted">ตั้งค่า API key เพื่อให้ AI ตรวจ</span>}
      {err && (
        <span className="small err" role="alert">
          {err}
        </span>
      )}
    </div>
  );
}

/** Grade many questions with limited concurrency. */
export async function aiGradeMany(
  jobs: { question: Question; answer: string; stem?: string; paper?: PaperAbstract }[],
  lang: 'th' | 'en',
  onEach: (qid: string, r: AiResult) => void,
  onProgress: (done: number) => void,
) {
  const key = getApiKey();
  let done = 0;
  let firstError: unknown = null;
  const queue = [...jobs];
  const worker = async () => {
    while (queue.length) {
      const j = queue.shift()!;
      try {
        onEach(j.question.id, await aiGrade({ apiKey: key, lang, ...j }));
      } catch (e) {
        firstError ??= e;
      }
      onProgress(++done);
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  if (firstError) throw firstError;
}
