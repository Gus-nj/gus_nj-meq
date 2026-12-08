import { useState } from 'react';
import { examSets, getSet } from '../data';
import { deleteAttempt, listAttempts } from '../lib/storage';
import { formatDate } from '../lib/router';
import { pct, summarize } from '../lib/scoring';
import { ConfirmDialog } from '../components/ConfirmDialog';

export function Home() {
  const [attempts, setAttempts] = useState(listAttempts);
  const [toDelete, setToDelete] = useState<string | null>(null);
  return (
    <main className="page" id="main">
      <section className="hero">
        <p className="eyebrow">PLO 12.2 · Digital Literacy · iPad-based MEQ</p>
        <h1>ฝึกสอบ MEQ ให้เหมือนวันจริง</h1>
        <p className="lede">
          ข้อสอบ {examSets.length} ชุด (ไทย {examSets.filter((s) => s.language !== 'en').length} · English {examSets.filter((s) => s.language === 'en').length}) เขียนขึ้นใหม่ตาม 7 objectives แต่ละชุดแบ่งเป็นตอน มีเวลาของตัวเอง หมดเวลาแล้วไปต่อทันที ย้อนกลับไม่ได้
          มีช่วงแจกเอกสาร และมีตอนอ่าน abstract งานวิจัยสมมติ เมื่อทำเสร็จให้ AI ตรวจตาม rubric พร้อมคำแนะนำ หรือให้คะแนนตัวเอง
        </p>
      </section>

      <ul className="modes">
        <li>
          <a className="mode mode-primary" href="#/exam">
            <span className="mode-k">01</span>
            <span className="mode-t">สอบจำลอง</span>
            <span className="mode-d">หน้าตาแบบ Exam Pod จับเวลารายตอน ล็อกเมื่อหมดเวลา หรือเลือก “โหมดเรียนรู้” ที่ขอเฉลยได้ระหว่างทำ</span>
          </a>
        </li>
        <li>
          <a className="mode" href="#/practice">
            <span className="mode-k">02</span>
            <span className="mode-t">ฝึกรายหัวข้อ</span>
            <span className="mode-d">เลือกหัวข้อ ภาษา หรือ “เฉพาะข้อที่เคยพลาด” ให้ AI ตรวจและอธิบายทันที</span>
          </a>
        </li>
        <li>
          <a className="mode" href="#/cheatsheet">
            <span className="mode-k">03</span>
            <span className="mode-t">Cheat sheet</span>
            <span className="mode-d">สรุปกรอบความรู้: แหล่งข้อมูล, PubMed, AI tools, study design และจุด critique</span>
          </a>
        </li>
        <li>
          <a className="mode" href="#/flashcards">
            <span className="mode-k">04</span>
            <span className="mode-t">Flashcards</span>
            <span className="mode-d">keyword สำคัญทั้ง 7 objectives แตะเพื่อพลิกดูความหมาย จดจำว่าข้อไหนยังไม่แม่น</span>
          </a>
        </li>
        <li>
          <a className="mode" href="#/examday">
            <span className="mode-k">05</span>
            <span className="mode-t">เตรียมวันสอบ</span>
            <span className="mode-d">เช็กลิสต์ iPad + Exam Pod และเทคนิคจัดเวลาตอบ MEQ</span>
          </a>
        </li>
      </ul>

      {attempts.length > 0 && (
        <section aria-labelledby="hist">
          <h2 id="hist">ประวัติการสอบในเครื่องนี้</h2>
          <ul className="history">
            {attempts.map((a) => {
              const set = getSet(a.setId);
              if (!set) return null;
              const s = summarize(set, a.checks);
              return (
                <li key={a.id}>
                  <div>
                    <strong>{set.title}</strong>
                    <span className="muted small"> · {formatDate(a.startedAt)}</span>
                  </div>
                  <div className="history-right">
                    {a.finishedAt ? (
                      <>
                        <span className="small">{s.graded ? `${s.got}/${s.max} (${pct(s.got, s.max)}%)` : 'ยังไม่ให้คะแนน'}</span>
                        <a className="btn btn-ghost btn-sm" href={`#/review/${a.id}`}>
                          ดูสรุป
                        </a>
                      </>
                    ) : (
                      <a className="btn btn-primary btn-sm" href={`#/attempt/${a.id}`}>
                        ทำต่อ
                      </a>
                    )}
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setToDelete(a.id)} aria-label={`ลบการสอบ ${set.title}`}>
                      ลบ
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <ConfirmDialog
        open={toDelete !== null}
        title="ลบประวัติการสอบนี้?"
        confirmLabel="ลบ"
        tone="danger"
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete) deleteAttempt(toDelete);
          setToDelete(null);
          setAttempts(listAttempts());
        }}
      >
        <p>คำตอบและคะแนนของครั้งนี้จะหายถาวร</p>
      </ConfirmDialog>
    </main>
  );
}
