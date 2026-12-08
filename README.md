# PLO 12.2 MEQ Simulator

เว็บฝึกทำข้อสอบ MEQ (Digital Literacy) แบบจับเวลารายตอน สำหรับใช้บน desktop และ iPad
**เว็บฝึกส่วนตัว ไม่ใช่ข้อสอบหรือเอกสารทางการของคณะ**: ข้อสอบและ abstract ทุกชิ้นแต่งขึ้นใหม่ (fictional – for practice only)

## รันในเครื่อง

```bash
npm install
npm run dev        # เปิด http://localhost:5173
```

คำสั่งอื่น ๆ

| คำสั่ง | ทำอะไร |
|---|---|
| `npm run build` | build ไปที่ `dist/` |
| `npm run validate` | ตรวจไฟล์ข้อสอบ (คะแนน rubric, เวลา 95 นาที, ครบ 7 objectives) |
| `npm test` | Playwright ใน Google Chrome: desktop + iPad portrait/landscape |

## โหมดและฟีเจอร์

- **สอบจริงแบบ Exam Pod**: ซ้อมขั้นตอนเข้าสอบ (Examination Center → รหัสยืนยัน → LOG IN → I agree → Start) แล้วทำทีละข้อ มี Dashboard, ‹ n/N ›, ติดดาว, Appeal, Save และนาฬิกา HH:MM:SS หมดเวลาแล้วล็อกและไปตอนถัดไป
- **สอบจริงแบบเลื่อนทั้งตอน**: เห็นทุกข้อของตอนในหน้าเดียว
- **โหมดเรียนรู้**: ไม่ล็อกเวลา ย้อนกลับได้ ทุกข้อมีตัวช่วย 3 ระดับ (โครงคำตอบ → ประเด็นใน rubric → เฉลยเต็ม)
- **ฝึกรายหัวข้อ**: กรองตาม objective, ชุด, ภาษา หรือ “เฉพาะข้อที่เคยพลาด”
- **ข้อสอบภาษาอังกฤษ** 2 ชุด (set5, set6) จากทั้งหมด 6 ชุด
- **ให้ AI ตรวจอัตโนมัติ** (Claude `claude-opus-5-5`): ใส่ Anthropic API key ของตัวเองที่ console.anthropic.com ระบบเก็บ key ไว้ใน localStorage ของเบราว์เซอร์นี้เท่านั้น และส่งตรงไปที่ api.anthropic.com เท่านั้น ค่าใช้จ่ายประมาณ 1–2 เซนต์ต่อข้อ (คิดกับบัญชีของคุณ) ถ้าไม่มี key ใช้ “ตรวจเร็ว (keyword)” แบบออฟไลน์ได้
- **หน้าสรุป**: คะแนนรายตอนและราย objective, จุดอ่อน, จุดที่มั่นใจแต่ผิด, export .md/.json
- **เตรียมวันสอบ**: เช็กลิสต์ iPad + Exam Pod (ให้ยึดประกาศของคณะเป็นหลัก)

## เพิ่มชุดข้อสอบ

วางไฟล์ JSON ใหม่ใน `src/data/` ตาม schema ใน `src/types.ts` (ดู `set1-knee-oa.json` เป็นตัวอย่าง) แล้วรัน `npm run validate` ไฟล์จะถูกโหลดเข้าเว็บอัตโนมัติ

## Deploy (GitHub Pages)

workflow อยู่ที่ `.github/workflows/deploy.yml` และจะ build + deploy ทุกครั้งที่ push ไป `main`
ตั้งครั้งแรกใน GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**

ข้อมูลคำตอบเก็บใน `localStorage` ของเบราว์เซอร์เท่านั้น ไม่มี backend
