import { useState } from 'react';
import { categoryLabel, examSets, getSet, setTotals } from '../data';
import { type Attempt, listAttempts, saveAttempt, useStored } from '../lib/storage';
import { navigate } from '../lib/router';
import type { ExamSet } from '../types';

export function createAttempt(set: ExamSet, mode: 'exam' | 'guided', skin: 'exampod' | 'classic') {
  const now = Date.now();
  const a: Attempt = {
    id: `${set.id}-${now.toString(36)}`,
    setId: set.id,
    startedAt: now,
    sectionIndex: 0,
    sectionEndsAt: now + set.sections[0].minutes * 60_000,
    sectionUsedMs: {},
    answers: {},
    checks: {},
    mode,
    skin: mode === 'guided' ? 'exampod' : skin,
  };
  saveAttempt(a);
  navigate(`/attempt/${a.id}`);
}

export function LangBadge({ set }: { set: ExamSet }) {
  return <span className={`lang lang-${set.language ?? 'th'}`}>{set.language === 'en' ? 'English' : 'ภาษาไทย'}</span>;
}

export function ExamSelect() {
  const inProgress = listAttempts().filter((a) => !a.finishedAt);
  const [lang, setLang] = useStored<'all' | 'th' | 'en'>('exam.lang', 'all');
  const sets = examSets.filter((s) => lang === 'all' || (s.language ?? 'th') === lang);
  return (
    <main className="page" id="main">
      <p className="eyebrow">สอบจำลอง</p>
      <h1>เลือกชุดข้อสอบ</h1>
      <p className="lede">
        เลือกได้ 2 โหมด: <strong>สอบจริง</strong> (จับเวลา ล็อกเมื่อหมดเวลา หน้าตาแบบ Exam Pod) หรือ <strong>โหมดเรียนรู้</strong> สำหรับทำครั้งแรก
        ขอคำใบ้และดูเฉลยได้ทันทีระหว่างทำ
      </p>
      <div className="seg" role="radiogroup" aria-label="ภาษาของข้อสอบ">
        {(
          [
            ['all', 'ทุกภาษา'],
            ['th', 'ภาษาไทย'],
            ['en', 'English'],
          ] as const
        ).map(([v, l]) => (
          <button key={v} type="button" role="radio" aria-checked={lang === v} className={lang === v ? 'on' : ''} onClick={() => setLang(v)}>
            {l}
          </button>
        ))}
      </div>
      <ul className="set-grid">
        {sets.map((s) => {
          const t = setTotals(s);
          const active = inProgress.find((a) => a.setId === s.id);
          return (
            <li key={s.id} className="set-card">
              <div className="badges">
                <span className={`cat cat-${s.category}`}>{categoryLabel[s.category]}</span>
                <LangBadge set={s} />
              </div>
              <h2>{s.title}</h2>
              <p>{s.summary}</p>
              <dl className="set-stats">
                <div>
                  <dt>เวลา</dt>
                  <dd>{t.minutes} นาที</dd>
                </div>
                <div>
                  <dt>ตอน</dt>
                  <dd>{s.sections.length}</dd>
                </div>
                <div>
                  <dt>คะแนน</dt>
                  <dd>{t.points}</dd>
                </div>
              </dl>
              {active ? (
                <a className="btn btn-primary" href={`#/attempt/${active.id}`}>
                  ทำต่อ ({active.mode === 'guided' ? 'โหมดเรียนรู้' : 'กำลังสอบ'})
                </a>
              ) : (
                <a className="btn btn-primary" href={`#/exam/${s.id}`}>
                  เลือกโหมดและเริ่ม
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}

export function ExamIntro({ setId }: { setId: string }) {
  const set = getSet(setId);
  const [mode, setMode] = useState<'exam' | 'guided'>('exam');
  const [skin, setSkin] = useStored<'exampod' | 'classic'>('exam.skin', 'exampod');
  const [rehearse, setRehearse] = useStored<boolean>('exam.rehearse', true);
  if (!set) {
    return (
      <main className="page narrow" id="main">
        <h1>ไม่พบชุดข้อสอบ</h1>
        <a href="#/exam">กลับ</a>
      </main>
    );
  }
  const t = setTotals(set);
  const start = () => {
    if (mode === 'exam' && skin === 'exampod' && rehearse) navigate(`/pod/${set.id}`);
    else createAttempt(set, mode, skin);
  };
  return (
    <main className="page narrow" id="main">
      <a href="#/exam" className="back">
        ← ชุดข้อสอบทั้งหมด
      </a>
      <div className="badges">
        <span className={`cat cat-${set.category}`}>{categoryLabel[set.category]}</span>
        <LangBadge set={set} />
      </div>
      <h1>{set.title}</h1>
      <p className="lede">{set.summary}</p>

      <fieldset className="choice">
        <legend>โหมด</legend>
        <label className={`choice-card ${mode === 'exam' ? 'on' : ''}`}>
          <input type="radio" name="mode" checked={mode === 'exam'} onChange={() => setMode('exam')} />
          <span className="choice-t">สอบจริง</span>
          <span className="choice-d">จับเวลารายตอน เตือนเหลือ 1 นาที หมดเวลาล็อกและไปต่อทันที ย้อนกลับไม่ได้ ดูเฉลยได้หลังสอบ</span>
        </label>
        <label className={`choice-card ${mode === 'guided' ? 'on' : ''}`}>
          <input type="radio" name="mode" checked={mode === 'guided'} onChange={() => setMode('guided')} />
          <span className="choice-t">โหมดเรียนรู้ (ขอเฉลยได้)</span>
          <span className="choice-d">สำหรับทำครั้งแรก ไม่ล็อกเวลา ย้อนกลับได้ ทุกข้อมีตัวช่วย 3 ระดับ: โครงคำตอบ → ประเด็นที่ต้องมี → เฉลยเต็มพร้อมให้คะแนนตัวเอง</span>
        </label>
      </fieldset>

      {mode === 'exam' && (
        <fieldset className="choice">
          <legend>หน้าตาข้อสอบ</legend>
          <label className={`choice-card ${skin === 'exampod' ? 'on' : ''}`}>
            <input type="radio" name="skin" checked={skin === 'exampod'} onChange={() => setSkin('exampod')} />
            <span className="choice-t">แบบ Exam Pod (แนะนำ)</span>
            <span className="choice-d">ทีละข้อ มี Dashboard, ปุ่ม ‹ 5/7 ›, ติดดาว, Appeal, Save และนาฬิกามุมขวาบนแบบในแอปจริง</span>
          </label>
          <label className={`choice-card ${skin === 'classic' ? 'on' : ''}`}>
            <input type="radio" name="skin" checked={skin === 'classic'} onChange={() => setSkin('classic')} />
            <span className="choice-t">แบบเลื่อนทั้งตอน</span>
            <span className="choice-d">เห็นทุกข้อของตอนในหน้าเดียว</span>
          </label>
          {skin === 'exampod' && (
            <label className="switch">
              <input type="checkbox" role="switch" checked={rehearse} onChange={(e) => setRehearse(e.target.checked)} />
              <span>ซ้อมขั้นตอนเข้าสอบ (เลือกศูนย์สอบ → Log in → ยอมรับเงื่อนไข → Start)</span>
            </label>
          )}
        </fieldset>
      )}

      <table className="table">
        <caption className="sr-only">ตอนและเวลา</caption>
        <thead>
          <tr>
            <th scope="col">ตอน</th>
            <th scope="col" className="num">
              เวลา
            </th>
            <th scope="col" className="num">
              คะแนน
            </th>
          </tr>
        </thead>
        <tbody>
          {set.sections.map((s) => (
            <tr key={s.id} className={s.kind === 'handout' ? 'row-muted' : ''}>
              <td>{s.title}</td>
              <td className="num">{s.minutes} นาที</td>
              <td className="num">{s.questions.reduce((a, q) => a + q.points, 0) || '—'}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">รวม</th>
            <td className="num">{t.minutes} นาที</td>
            <td className="num">{t.points}</td>
          </tr>
        </tfoot>
      </table>

      <button type="button" className="btn btn-primary btn-lg" onClick={start}>
        {mode === 'guided' ? 'เริ่มโหมดเรียนรู้' : `เริ่มสอบ (${t.minutes} นาที)`}
      </button>
    </main>
  );
}
