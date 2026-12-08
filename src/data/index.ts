import type { ExamSet, Question, Section } from '../types';

// Every *.json file in this folder is an exam set — drop a new file here to add a set.
const modules = import.meta.glob<{ default: ExamSet }>('./*.json', { eager: true });

export const examSets: ExamSet[] = Object.keys(modules)
  .sort()
  .map((k) => modules[k].default);

export function getSet(id: string): ExamSet | undefined {
  return examSets.find((s) => s.id === id);
}

export interface QuestionRef {
  set: ExamSet;
  section: Section;
  question: Question;
  /** the section that holds the paper, if this question relies on it */
  paperSection?: Section;
}

export const allQuestions: QuestionRef[] = examSets.flatMap((set) =>
  set.sections.flatMap((section) =>
    section.questions.map((question) => ({
      set,
      section,
      question,
      paperSection: section.paper ? section : undefined,
    })),
  ),
);

export function setTotals(set: ExamSet) {
  const questions = set.sections.flatMap((s) => s.questions);
  return {
    minutes: set.sections.reduce((a, s) => a + s.minutes, 0),
    points: questions.reduce((a, q) => a + q.points, 0),
    questions: questions.length,
  };
}

/** Question-section number (handout sections are not counted), 1-based. */
export function sectionNumber(set: ExamSet, index: number) {
  return set.sections.slice(0, index + 1).filter((s) => s.kind !== 'handout').length;
}

export const categoryLabel: Record<ExamSet['category'], string> = {
  clinical: 'เคสคลินิก',
  community: 'สุขภาพชุมชน',
  'non-medical': 'นอกเหนือการแพทย์',
};
