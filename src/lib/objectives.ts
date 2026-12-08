import type { ObjectiveId } from '../types';

export const objectives: Record<ObjectiveId, { short: string; full: string }> = {
  1: { short: 'ตั้งคำถาม (PICO)', full: 'Formulate questions from a clinical scenario' },
  2: { short: 'เลือกแหล่งข้อมูล', full: 'Choose appropriate sources for conducting a literature search' },
  3: {
    short: 'ข้อดี/ข้อจำกัดของแหล่งข้อมูล',
    full: 'Critically analyse the advantages and limitations of selected information sources in relation to the clinical question',
  },
  4: { short: 'PubMed search strategy', full: 'Define key search terms and develop an appropriate search strategy using PubMed' },
  5: { short: 'เลือกและใช้ AI tools', full: 'Select appropriate AI tools and use AI-assisted information search tools' },
  6: { short: 'ข้อดี/ข้อจำกัดของ AI', full: 'Critically analyse the advantages and limitations of AI-assisted information search' },
  7: {
    short: 'Study design & PICO ของ paper',
    full: 'Identify the study design and apply the PICO framework to assess the relevance of research articles to the clinical question',
  },
};

export const objectiveIds: ObjectiveId[] = [1, 2, 3, 4, 5, 6, 7];

/** Practice-mode topic groups */
export const practiceTopics: { id: string; label: string; hint: string; objectives: ObjectiveId[] }[] = [
  { id: 'question', label: 'ตั้งคำถาม & PICO', hint: 'Objective 1', objectives: [1] },
  { id: 'sources', label: 'แหล่งข้อมูล: เลือก + ข้อดี/ข้อจำกัด', hint: 'Objective 2–3', objectives: [2, 3] },
  { id: 'pubmed', label: 'PubMed search', hint: 'Objective 4', objectives: [4] },
  { id: 'ai', label: 'AI tools', hint: 'Objective 5–6', objectives: [5, 6] },
  { id: 'paper', label: 'อ่าน paper', hint: 'Objective 7', objectives: [7] },
];
