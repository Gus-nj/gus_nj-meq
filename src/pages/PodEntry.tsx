import { useState } from 'react';
import { getSet, setTotals } from '../data';
import { createAttempt } from './ExamSelect';

const CENTERS = ['MED-PRACTICE', 'demo-room', 'training'];

/**
 * Rehearsal of the Exam Pod entry flow seen in university manuals:
 * Examination Center → typed confirmation → LOG IN → cover page + "I agree" → Start.
 * Nothing here is sent anywhere; any username works.
 */
export function PodEntry({ setId }: { setId: string }) {
  const set = getSet(setId);
  const [step, setStep] = useState<'center' | 'login' | 'cover'>('center');
  const [center, setCenter] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [user, setUser] = useState('');
  const [agree, setAgree] = useState(false);
  if (!set) return null;
  const t = setTotals(set);

  return (
    <main className="pod" id="main">
      <p className="pod-note">ซ้อมขั้นตอนเข้าสอบแบบ Exam Pod · ไม่มีการส่งข้อมูลใด ๆ</p>

      {step === 'center' && (
        <section className="pod-panel" aria-labelledby="pc">
          <h1 id="pc">Examination Center</h1>
          <ul className="pod-list">
            {CENTERS.map((c) => (
              <li key={c}>
                <button type="button" onClick={() => { setCenter(c); setCode(''); }}>
                  {c}
                </button>
              </li>
            ))}
          </ul>
          {center && (
            <div className="pod-alert" role="alertdialog" aria-labelledby="pa-h" aria-describedby="pa-d">
              <h2 id="pa-h">Confirmation Required</h2>
              <p id="pa-d">
                You are accessing the room <strong>{center}</strong>. The decision cannot be undone. Please type the examination center code given by your
                instructor.
              </p>
              <p className="small muted">(ในการซ้อม ให้พิมพ์ชื่อศูนย์สอบ: {center})</p>
              <input className="pod-input" value={code} onChange={(e) => setCode(e.target.value)} aria-label="examination center code" autoFocus autoCapitalize="off" autoComplete="off" />
              <div className="pod-alert-actions">
                <button type="button" onClick={() => setCenter(null)}>
                  Cancel
                </button>
                <button type="button" disabled={code.trim() !== center} onClick={() => setStep('login')}>
                  OK
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {step === 'login' && (
        <section className="pod-panel pod-login" aria-labelledby="pl">
          <h1 id="pl">LOG IN</h1>
          <label className="sr-only" htmlFor="pod-user">
            Username
          </label>
          <input id="pod-user" className="pod-input" placeholder="Username" value={user} onChange={(e) => setUser(e.target.value)} autoComplete="off" autoCapitalize="off" />
          <p className="small muted">ซ้อมเท่านั้น: พิมพ์อะไรก็ได้ (อย่าใส่รหัสผ่านจริง)</p>
          <button type="button" className="pod-btn" disabled={!user.trim()} onClick={() => setStep('cover')}>
            Next
          </button>
        </section>
      )}

      {step === 'cover' && (
        <section className="pod-panel pod-cover" aria-labelledby="pv">
          <h1 id="pv">{set.title}</h1>
          <p className="pod-date">{new Date().toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short' })}</p>
          <hr />
          <h2>คำสั่ง</h2>
          <ol>
            <li>
              ข้อสอบชุดนี้มีทั้งหมด {set.sections.filter((s) => s.kind !== 'handout').length} ตอน รวม {t.minutes} นาที ({set.sections.map((s) => `${s.minutes}`).join(' + ')} นาที)
            </li>
            <li>แต่ละตอนมีเวลาของตัวเอง หมดเวลาแล้วระบบไปตอนถัดไปทันที กลับไปแก้ตอนก่อนหน้าไม่ได้</li>
            <li>พิมพ์คำตอบแล้วกด Save ทุกข้อ ตรวจใน Dashboard ว่า completed ครบ</li>
            <li>มีช่วงแจกเอกสาร print-out ซึ่งห้ามแตะเอกสารจนกว่าจะเริ่มตอนถัดไป</li>
          </ol>
          <hr />
          <label className="pod-agree">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />I agree to the terms and conditions
          </label>
          <button type="button" className="pod-btn" disabled={!agree} onClick={() => createAttempt(set, 'exam', 'exampod')}>
            Start
          </button>
        </section>
      )}
    </main>
  );
}
