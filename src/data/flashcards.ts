import type { ObjectiveId } from '../types';

export interface Flashcard {
  id: string;
  obj: ObjectiveId;
  front: string;
  back: string;
}

/** Keyword → meaning cards covering the 7 objectives. Written fresh for practice. */
const raw: [ObjectiveId, string, string][] = [
  // 1 · Formulating questions
  [1, 'PICO', '**P**opulation/Patient · **I**ntervention/Exposure · **C**omparison · **O**utcome\nใช้แตกสถานการณ์เป็นคำถามที่ค้นได้'],
  [1, 'Background question', 'คำถามความรู้ทั่วไป (what/how/why) เช่น "โรค X คืออะไร"\nตอบได้จาก textbook'],
  [1, 'Foreground question', 'คำถามเฉพาะผู้ป่วยเพื่อตัดสินใจ เขียนในรูป PICO\nตอบด้วย original article, SR หรือ guideline'],
  [1, 'Clinical question ที่ดี', 'ชัดเจน, ตอบได้ด้วยการสืบค้น, มี PICO ครบ, ตรงกับปัญหาของผู้ป่วยในโจทย์'],
  [1, 'ประเภทคำถาม → design', 'Therapy → RCT\nHarm/etiology → cohort, case-control\nPrognosis → cohort\nDiagnosis → cross-sectional\nPrevalence → cross-sectional'],
  [1, 'Outcome ที่ควรเลือก', 'Patient-important / clinical outcome (อาการ, การตาย, คุณภาพชีวิต) ดีกว่า surrogate outcome (ค่าแล็บ)'],
  [1, 'PECO', 'ใช้แทน PICO เมื่อเป็นคำถามด้าน harm/etiology: **E**xposure แทน Intervention'],

  // 2 · Choosing sources
  [2, '4 key factors เลือกแหล่งข้อมูล', '**Credibility** (trustworthiness)\n**Recency**\n**General vs Specificity**\n**Comprehensibility**'],
  [2, 'Credibility', 'ความน่าเชื่อถือ: ผู้เขียน/สำนักพิมพ์, peer review, ระดับหลักฐาน, conflict of interest'],
  [2, 'Recency', 'ความทันสมัย\nOriginal article สูงสุด, textbook ต่ำสุด'],
  [2, 'General vs Specificity', 'แหล่งที่กว้าง (textbook) ไม่ตอบคำถามเฉพาะ\nแหล่งที่เฉพาะ (original article) ตรงคำถามแต่แคบ'],
  [2, 'Comprehensibility', 'ความเข้าใจง่ายสำหรับผู้อ่าน\nTextbook/guideline อ่านง่าย, original article ต้องมีทักษะ appraise'],
  [2, 'Standard textbook', '+ พื้นฐานครบ เข้าใจง่าย เหมาะกับ background question\n− Recency ต่ำสุด, general'],
  [2, 'Narrative review', '+ สรุปภาพรวมอ่านง่าย\n− ไม่เป็นระบบ ผู้เขียนเลือกอ้างอิงเอง เสี่ยง bias'],
  [2, 'Clinical practice guideline', '+ Ready to use มากที่สุด, credibility สูง, มี strength of recommendation\n− Update ช้า, อาจไม่ตรงบริบท, อาจมี COI'],
  [2, 'Systematic review / meta-analysis', '+ รวมหลักฐานอย่างเป็นระบบ บนสุดของ hierarchy\n− คุณภาพขึ้นกับงานที่รวม, อาจไม่ทันงานใหม่'],
  [2, 'Original article', '+ Recency สูงสุด, specific ตรงคำถาม\n− ต้อง critical appraise เอง, งานเดียวอาจ generalize ไม่ได้'],
  [2, 'PubMed / MEDLINE', 'ฟรี, ใช้ MeSH, ครอบคลุม biomedicine — ฐานหลักสำหรับนักศึกษาแพทย์'],
  [2, 'Embase', 'ต้องสมัครสมาชิก, เด่น pharmacology + วารสารยุโรป, ใช้ Emtree'],
  [2, 'Scopus / Web of Science', 'สหสาขา มี citation analysis ส่วนใหญ่ต้องสมัครสมาชิก'],
  [2, 'Google Scholar', '+ ฟรี กว้างมาก รวม grey literature\n− filter น้อย, การเรียงผลไม่โปร่งใส, ทำซ้ำ (reproduce) ยาก'],
  [2, 'Cochrane Library', 'แหล่งรวม systematic review คุณภาพสูง (Cochrane reviews) และทะเบียน trial'],
  [2, 'Grey literature', 'เอกสารที่ไม่ได้ตีพิมพ์ในวารสาร เช่น รายงาน, thesis, conference abstract\nช่วยลด publication bias แต่คุณภาพหลากหลาย'],

  // 3 · Advantages/limitations of sources
  [3, 'Evidence hierarchy', 'SR-MA › RCT › cohort › case-control › cross-sectional › case series/report › expert opinion'],
  [3, 'Peer review', 'ผู้เชี่ยวชาญตรวจก่อนตีพิมพ์ → เพิ่ม credibility แต่ไม่ได้รับประกันว่าถูกต้องทั้งหมด'],
  [3, 'Conflict of interest (COI)', 'ผลประโยชน์ทับซ้อน เช่น บริษัทยาให้ทุน อาจทำให้ผลหรือการสรุปลำเอียง'],
  [3, 'Strength of recommendation', 'ระดับความหนักแน่นของคำแนะนำใน guideline (เช่น GRADE strong/weak)'],
  [3, 'Publication bias', 'งานที่ผลบวกมีโอกาสตีพิมพ์มากกว่า → หลักฐานที่เห็นดูดีเกินจริง'],
  [3, 'Social media / health website', '− credibility ต่ำ, ไม่มี peer review, อาจมีโฆษณาแฝง\nใช้เป็นจุดเริ่มคำถาม ไม่ใช่หลักฐาน'],
  [3, 'วิธีตอบ "ข้อดี 2 / ข้อจำกัด 2"', 'เขียนเป็นข้อ ๆ แต่ละข้อผูกกับศัพท์ในกรอบ (credibility, recency, specificity, comprehensibility) + เหตุผลในบริบทโจทย์'],

  // 4 · PubMed
  [4, 'MeSH', 'Medical Subject Headings: คำศัพท์ควบคุมที่ NLM ใช้ index บทความ → จับคำพ้องความหมายได้'],
  [4, '[tiab]', 'ค้นใน Title/Abstract — ใช้กับ free text เพื่อเก็บบทความใหม่ที่ยังไม่ถูก index MeSH'],
  [4, '[majr]', 'MeSH Major Topic: บทความที่หัวข้อนั้นเป็นประเด็นหลัก → narrow'],
  [4, 'Explode (MeSH)', 'ค้นรวมคำที่อยู่ใต้ MeSH term นั้นใน tree โดยอัตโนมัติ (ค่าเริ่มต้น) → broaden'],
  [4, 'Boolean OR', 'ใช้รวม synonym **ภายใน concept เดียวกัน** → ผลมากขึ้น'],
  [4, 'Boolean AND', 'ใช้เชื่อม **ระหว่าง concepts** → ผลน้อยลง แม่นขึ้น'],
  [4, 'Boolean NOT', 'ตัดคำออก — ใช้อย่างระวัง อาจตัดงานที่เกี่ยวข้องทิ้ง'],
  [4, 'Truncation *', 'ค้นคำที่ขึ้นต้นเหมือนกัน เช่น curcumin* → curcumin, curcuminoids'],
  [4, 'Phrase search " "', 'ค้นเป็นวลีตรงตัว เช่น "knee osteoarthritis"'],
  [4, 'Search strategy ขั้นตอน', '1) แตก PICO เป็น concepts (มัก P + I)\n2) แต่ละ concept: MeSH OR free text [tiab]\n3) AND ระหว่าง concepts\n4) ใช้ filter'],
  [4, 'ผลเยอะไป → Narrow', 'เพิ่ม concept (AND), ใช้ [majr]/[ti], filter design/ปี/อายุ, Clinical Queries แบบ narrow'],
  [4, 'ผลน้อยไป → Broaden', 'เพิ่ม synonym (OR), truncation, MeSH explode, ตัด concept ที่ไม่จำเป็น, เอา filter ออก, Similar articles'],
  [4, 'Clinical Queries', 'เครื่องมือใน PubMed กรองตามประเภทคำถาม (therapy, diagnosis, etiology, prognosis) แบบ broad/narrow'],
  [4, 'Filters', 'Article type (RCT, SR), publication date, age, species (humans), language, free full text'],
  [4, 'Similar articles / Cited by', 'หางานที่เกี่ยวข้องจากบทความที่ใช่แล้ว → ขยายผลค้น'],

  // 5 · AI tools
  [5, '3 รูปแบบการใช้ AI ค้นข้อมูล', '**Information retrieval** · **Literature searching** · **Synthesize**'],
  [5, 'Elicit / Consensus / SciSpace', 'หาและสรุปงานวิจัยด้วยภาษาธรรมชาติ\nใช้ Semantic Scholar corpus → English only, full text เฉพาะ open access'],
  [5, 'Semantic Scholar', 'ฐานข้อมูลงานวิจัยฟรีที่มี AI ช่วย เป็น corpus ของ AI search tools หลายตัว'],
  [5, 'Perplexity / Gemini Deep Research', 'ค้นเว็บแล้วเรียบเรียงเป็นรายงานพร้อมลิงก์ — เร็ว แต่แหล่งปนวิชาการ/ไม่วิชาการ ต้องตรวจ reference'],
  [5, 'NotebookLM', 'สรุป/ถามตอบจาก **แหล่งที่เราใส่เอง** พร้อมอ้างอิงตำแหน่งในเอกสาร → ลด hallucination'],
  [5, 'Prompt ที่ดีสำหรับค้นงานวิจัย', 'ระบุ PICO, ประเภทหลักฐานที่ต้องการ, ช่วงปี และขอ reference ที่ตรวจสอบได้'],
  [5, 'เลือก AI tool ให้ตรงงาน', 'หา paper → Elicit/Consensus\nสรุปภาพรวมจากเว็บ → Perplexity/Deep Research\nสรุปจากเอกสารที่มี → NotebookLM'],

  // 6 · AI advantages/limitations
  [6, 'Traditional vs AI search', 'Speed: ช้า vs เร็ว\nAccuracy: สูง (ถ้ามีทักษะ) vs ไม่แน่นอน\nTransparency: สูง vs มักต่ำ\nSkill: สูง vs ต่ำ–กลาง\nNovel discovery: จำกัด vs สูง\nAcceptance: สูง vs กำลังเกิดขึ้น'],
  [6, 'Hallucination', 'AI แต่งข้อมูลหรือ reference ที่ไม่มีจริง → ต้องตรวจทุกอ้างอิงกับต้นฉบับ'],
  [6, 'AI dependency', 'พึ่ง AI จนทักษะค้นและคิดวิเคราะห์ของตัวเองลดลง'],
  [6, 'Automation bias', 'เชื่อผลของ AI มากกว่าหลักฐานหรือวิจารณญาณของตัวเอง'],
  [6, 'AI bias', 'ผลลำเอียงจากข้อมูลที่ใช้ train เช่น ขาดข้อมูลประชากรบางกลุ่ม หรือภาษาอื่นนอกจากอังกฤษ'],
  [6, 'Data privacy', 'ห้ามใส่ข้อมูลผู้ป่วยที่ระบุตัวตนได้ลง AI ภายนอก (PDPA)'],
  [6, 'Transparency (AI)', 'ไม่รู้ว่า AI ค้นจากไหน เลือกและเรียงผลอย่างไร → ทำซ้ำและตรวจสอบยาก'],
  [6, 'ข้อดีของ AI search', 'เร็ว, ใช้ภาษาธรรมชาติได้, สรุปให้, ช่วยหาแนวคิดหรืองานใหม่ (novel discovery), ใช้ทักษะน้อย'],
  [6, 'แนวปฏิบัติการใช้ AI', 'ชี้แจงทุกครั้งที่ใช้, รับผิดชอบเนื้อหาเอง, ไม่ใส่ข้อมูลผู้ป่วย, ตรวจ reference, ไม่ใช้แทนการคิดของตัวเอง'],

  // 7 · Study design & PICO of paper
  [7, 'RCT', 'สุ่มให้ intervention แล้วติดตามผล → ค่า RR, ARR, NNT, MD\nเหมาะกับคำถาม therapy'],
  [7, 'Cohort study', 'เริ่มจาก exposure แล้วติดตามไปหา outcome → RR/HR, incidence\nเหมาะกับ prognosis, harm'],
  [7, 'Case-control study', 'เริ่มจาก outcome แล้วย้อนหา exposure → OR\nเหมาะกับโรคหรือผลเสียที่เกิดน้อย'],
  [7, 'Cross-sectional study', 'วัด exposure + outcome ณ จุดเวลาเดียว → prevalence\nบอก causation ไม่ได้'],
  [7, 'Systematic review & meta-analysis', 'ค้นและรวมงานอย่างเป็นระบบ → pooled estimate (forest plot)\nดู heterogeneity (I²)'],
  [7, 'Randomization', 'การสุ่ม → กระจาย confounder ทั้งที่รู้และไม่รู้ให้เท่ากัน ลด selection bias'],
  [7, 'Blinding', 'ปกปิดกลุ่มการรักษา → ลด performance/detection bias (สำคัญมากเมื่อ outcome อัตวิสัย เช่น pain)'],
  [7, 'Open-label', 'ทุกคนรู้ว่าได้รับอะไร → เสี่ยง bias โดยเฉพาะ outcome อัตวิสัย'],
  [7, 'Intention-to-treat (ITT)', 'วิเคราะห์ตามกลุ่มที่ถูกสุ่ม แม้จะออกจากการศึกษา → รักษาประโยชน์ของการสุ่ม'],
  [7, 'Confounding', 'ปัจจัยที่สัมพันธ์ทั้ง exposure และ outcome ทำให้ผลดูเกี่ยวกันทั้งที่อาจไม่ใช่ (ปัญหาหลักของ observational study)'],
  [7, 'Selection bias', 'กลุ่มที่เปรียบเทียบต่างกันตั้งแต่ต้นจากวิธีคัดเลือก เช่น non-randomized'],
  [7, 'RR / HR', 'Risk ratio / Hazard ratio\n= 1 ไม่ต่าง, < 1 ลดความเสี่ยง, > 1 เพิ่มความเสี่ยง'],
  [7, 'Odds ratio (OR)', 'อัตราส่วน odds ใช้ใน case-control\n= 1 ไม่สัมพันธ์, < 1 ป้องกัน, > 1 เสี่ยง'],
  [7, 'ARR & NNT', 'ARR = ความเสี่ยงกลุ่มควบคุม − กลุ่มรักษา\nNNT = 1 / ARR (จำนวนที่ต้องรักษาเพื่อป้องกัน 1 เหตุการณ์)'],
  [7, '95% CI', 'ช่วงที่น่าจะครอบค่าจริง\nRatio คร่อม **1** หรือ difference คร่อม **0** → ไม่มีนัยสำคัญ\nCI กว้าง → ไม่แม่นยำ/sample เล็ก'],
  [7, 'p-value', 'p < 0.05 → มีนัยสำคัญทางสถิติ แต่ไม่ได้บอกขนาดผลหรือความสำคัญทางคลินิก'],
  [7, 'Statistical vs clinical significance', 'ผลมีนัยสำคัญทางสถิติอาจเล็กเกินจะมีความหมายต่อผู้ป่วย — ดูขนาดผลและ CI'],
  [7, 'Surrogate outcome', 'ตัวชี้วัดแทน (ค่าแล็บ, imaging) ซึ่งอาจไม่สะท้อนผลจริงต่อผู้ป่วย'],
  [7, 'Generalizability (external validity)', 'นำผลไปใช้กับผู้ป่วยของเราได้แค่ไหน — ดู setting, เกณฑ์คัดเข้า/ออก, ประชากร'],
  [7, 'Heterogeneity (I²)', 'ความต่างของผลระหว่างงานใน meta-analysis\nI² สูง (> 50%) → รวมผลอย่างระวัง'],
  [7, 'SMD', 'Standardized mean difference: ใช้รวมผลที่วัดด้วยเครื่องมือต่างกัน\n≈0.2 เล็ก, 0.5 กลาง, 0.8 ใหญ่'],
  [7, 'ประเมิน relevance ด้วย PICO', 'เทียบ PICO ของงานวิจัยกับ PICO ของผู้ป่วยในโจทย์ — ตรงไหนต่าง และกระทบการนำไปใช้อย่างไร'],
  [7, 'โครงตอบ "อ่าน paper"', 'Design + เหตุผล → PICO ของงาน vs ของเรา → แปลผล (ค่า + CI) → ข้อจำกัด → นำไปใช้ได้หรือไม่'],
  [7, 'Overstatement', 'บทสรุปเกินกว่าหลักฐาน เช่น อ้างว่า "ดีกว่า" ทั้งที่ CI คร่อม 1 หรือเป็นแค่ observational'],
];

export const flashcards: Flashcard[] = raw.map(([obj, front, back]) => ({ id: `fc${obj}-${front}`, obj, front, back }));
