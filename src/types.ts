/** Objective number 1–7 (PLO 12.2 Digital Literacy) */
export type ObjectiveId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface RubricItem {
  /** ประเด็นที่ต้องมีจึงได้คะแนน */
  text: string;
  points: number;
}

export interface Question {
  /** unique within the whole app, e.g. "s1-q2.1" */
  id: string;
  /** โจทย์ (supports **bold**, line breaks, "- " bullets) */
  prompt: string;
  objective: ObjectiveId;
  points: number;
  /** เฉลยตัวอย่าง */
  modelAnswer: string;
  /** sum of rubric points must equal `points` */
  rubric: RubricItem[];
  /** keyword ที่ควรปรากฏในคำตอบ (ใช้ไฮไลต์) — case-insensitive substring match */
  keywords: string[];
}

export interface PaperAbstract {
  title: string;
  authors: string;
  journal: string;
  sections: { heading: string; text: string }[];
  /** e.g. "Funding: ..." */
  footnote?: string;
}

export interface Section {
  id: string;
  title: string;
  minutes: number;
  /** "handout" = ช่วงแจกเอกสาร ห้ามทำอะไร (no questions) */
  kind: 'questions' | 'handout';
  /** ข้อมูล scenario ที่เปิดเพิ่มในตอนนี้ */
  stem?: string;
  /** fictional abstract (print-out) shown in this section */
  paper?: PaperAbstract;
  questions: Question[];
}

export interface ExamSet {
  id: string;
  title: string;
  /** clinical | community | non-medical */
  category: 'clinical' | 'community' | 'non-medical';
  /** language of prompts/answers; default "th" */
  language?: 'th' | 'en';
  summary: string;
  sections: Section[];
}
