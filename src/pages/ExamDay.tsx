import { useStored } from '../lib/storage';

const BEFORE = [
  'ชาร์จ iPad เต็ม และเตรียม power bank + สายชาร์จ (บางที่อนุญาตให้เสียบชาร์จระหว่างสอบ)',
  'อัปเดตแอป Exam Pod เป็นเวอร์ชันล่าสุดจาก App Store ตั้งแต่คืนก่อนสอบ',
  'ปิด Guided Access (Settings → Accessibility → Guided Access) ตามคำแนะนำในคู่มือของผู้พัฒนาแอป',
  'ปิด Low Power Mode (Settings → Battery)',
  'ปิดการอัปเดต iPadOS อัตโนมัติ (Settings → General → Software Update → Automatic Updates)',
  'Restart iPad และปิดแอปที่เปิดค้างก่อนเข้าห้องสอบ',
  'ถอดเคส/คีย์บอร์ดตามประกาศของคณะ และไม่นำ smartwatch เข้าห้องสอบ',
  'จำ username และรหัสศูนย์สอบที่อาจารย์จะประกาศ',
];

const DURING = [
  'เลือก Examination Center → พิมพ์รหัสยืนยัน → LOG IN → อ่านคำสั่ง → ติ๊ก “I agree” → Start',
  'พิมพ์คำตอบแล้วกด Save ทุกข้อ เปิด Dashboard (ไอคอนตาราง มุมซ้ายบน) เช็กว่า completed ครบ',
  'ข้อที่ไม่มั่นใจ กดดาว ☆ ไว้ แล้วกลับมาทวนก่อนหมดเวลาตอน',
  'ดูนาฬิกามุมขวาบนเป็นระยะ: หมดเวลาแล้วไปตอนถัดไปทันที ย้อนกลับไม่ได้',
  'ช่วงแจกเอกสาร: วางเอกสารคว่ำ ห้ามแตะจนกว่าจะเริ่มตอนถัดไป',
  'ถ้าแอปค้างหรือมีปัญหา ยกมือแจ้งผู้คุมสอบทันที อย่าแก้เอง',
];

const TIPS = [
  'ข้อ “ข้อดี 2 / ข้อจำกัด 2” → เขียนเป็นข้อ ๆ ให้ครบ 2+2 และใช้ศัพท์ในกรอบ (credibility, recency, specificity, comprehensibility…)',
  'อ่าน paper: design → PICO → ผล + 95% CI → ข้อจำกัด → นำไปใช้กับโจทย์',
  'จัดเวลา: ประมาณ 1 นาทีต่อ 1 คะแนน และเผื่อ 1–2 นาทีท้ายตอนไว้ Save และทวน',
  'ตอบสั้น กระชับ เป็นข้อ ๆ ดีกว่าเขียนยาวแต่ไม่ตรงประเด็น ผู้ตรวจให้คะแนนตาม rubric',
];

export function ExamDay() {
  const [done, setDone] = useStored<Record<string, boolean>>('examday.done', {});
  const List = ({ items, prefix }: { items: string[]; prefix: string }) => (
    <ul className="checklist">
      {items.map((t, i) => {
        const id = `${prefix}${i}`;
        return (
          <li key={id}>
            <label>
              <input type="checkbox" checked={!!done[id]} onChange={(e) => setDone((d) => ({ ...d, [id]: e.target.checked }))} />
              <span>{t}</span>
            </label>
          </li>
        );
      })}
    </ul>
  );
  return (
    <main className="page narrow" id="main">
      <p className="eyebrow">Exam Pod</p>
      <h1>เตรียมวันสอบ</h1>
      <p className="lede">
        สรุปจากคู่มือการสอบด้วยแอป Exam Pod (ระบบ ExamPlus) ที่มหาวิทยาลัยอื่นเผยแพร่ รายละเอียดของคณะอาจต่างไป
        <strong> ให้ยึดประกาศของคณะเป็นหลัก</strong>
      </p>

      <section className="cs">
        <h2>คืนก่อนสอบ / ก่อนเข้าห้อง</h2>
        <List items={BEFORE} prefix="b" />
      </section>
      <section className="cs">
        <h2>ระหว่างสอบใน Exam Pod</h2>
        <List items={DURING} prefix="d" />
        <p>
          <a className="btn btn-primary" href="#/exam">
            ซ้อมกับหน้าตาแบบ Exam Pod →
          </a>
        </p>
      </section>
      <section className="cs">
        <h2>เทคนิคทำ MEQ</h2>
        <ul>
          {TIPS.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>
      <p className="small muted">
        <button type="button" className="linklike" onClick={() => setDone({})}>
          ล้างเครื่องหมายทั้งหมด
        </button>
      </p>
    </main>
  );
}
