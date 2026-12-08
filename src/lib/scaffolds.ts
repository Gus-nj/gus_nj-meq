import type { ObjectiveId } from '../types';

/** Level-1 hint: a generic answer structure for each objective (no answer content). */
export const scaffolds: Record<ObjectiveId, string> = {
  1: 'โครงคำตอบ\n- P: ใคร (อายุ, โรค, บริบทสำคัญ)\n- I: intervention / exposure ที่สนใจ\n- C: เทียบกับอะไร\n- O: ผลที่วัดได้ ทั้งประโยชน์และอันตราย\n- เขียนรวมเป็น **ประโยคคำถาม** 1 ประโยค\n- ถ้าถามประเภทคำถาม: background/foreground + therapy/diagnosis/prognosis/harm + design ที่เหมาะ',
  2: 'โครงคำตอบ\n- ระบุ **ประเภทแหล่ง** (textbook / narrative review / guideline / systematic review / original article) หรือ database ให้ชัด\n- ให้เหตุผลด้วย **4 key factors**: Credibility, Recency, General vs Specificity, Comprehensibility\n- ผูกเหตุผลกับโจทย์ (คำถามแบบไหน ต้องการเร็วแค่ไหน)',
  3: 'โครงคำตอบ “ข้อดี 2 / ข้อจำกัด 2”\n- เขียนแยกเป็นข้อ ๆ ให้ครบ 2+2\n- แต่ละข้อใช้ศัพท์จากกรอบ (credibility, recency, specificity, comprehensibility, COI, update ช้า ฯลฯ)\n- ต่อด้วยเหตุผลสั้น ๆ ว่ากระทบคำถามในโจทย์อย่างไร',
  4: 'โครงคำตอบ\n- แตก PICO เป็น **concept** (มักใช้ P + I)\n- แต่ละ concept: MeSH + free text [tiab] + synonym, truncation *, phrase " "\n- **OR** ภายใน concept, **AND** ระหว่าง concept, ใส่วงเล็บ\n- ผลเยอะไป → narrow (filter design/ปี/อายุ, Clinical Queries, เพิ่ม concept) · ผลน้อยไป → broaden',
  5: 'โครงคำตอบ\n- ชื่อ tool + **รูปแบบการใช้** (information retrieval / literature searching / synthesize)\n- เหตุผลที่เหมาะกับงานนี้ (หางานวิจัย? สรุปจากเอกสารที่เลือกเอง?)\n- บอกสั้น ๆ ว่าจะตรวจผลลัพธ์อย่างไร',
  6: 'โครงคำตอบ\n- ข้อดีเทียบ traditional: speed, skill requirement, novel discovery\n- ข้อจำกัด: transparency, accuracy variable, Semantic Scholar (English only / open access), acceptance\n- 6 ข้อจำกัดของ AI: hallucination, dependency, automation bias, AI bias, data privacy, psychological impact\n- แนวปฏิบัติ: ชี้แจงการใช้, รับผิดชอบเอง, ห้ามใส่ข้อมูลผู้ป่วย (PDPA), ไม่ใช้แทนการคิด',
  7: 'โครงคำตอบ (อ่าน paper)\n- **Design** + เหตุผลจาก abstract (สุ่ม? ติดตามไปข้างหน้า? วัด ณ จุดเดียว?)\n- **PICO ของงาน** เทียบ PICO ของเรา → ตรง/ไม่ตรงตรงไหน\n- **แปลผล**: ค่า (RR/OR/MD) + 95% CI คร่อม 1 หรือ 0 ไหม\n- **ข้อจำกัด**: randomization, blinding, ITT, sample size, surrogate, follow-up, COI, generalizability\n- **นำไปใช้**: ใช้กับผู้ป่วย/สถานการณ์ได้ไหม และควรหาหลักฐานอะไรเพิ่ม',
};

export const confidenceLabels = { 3: 'มั่นใจ', 2: 'ไม่แน่ใจ', 1: 'เดา' } as const;
export type Confidence = 1 | 2 | 3;
