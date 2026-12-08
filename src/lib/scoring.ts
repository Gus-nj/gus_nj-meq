import type { ExamSet, ObjectiveId, Question } from '../types';
import { objectiveIds } from './objectives';

export function questionScore(q: Question, checked: number[] = []) {
  return q.rubric.reduce((a, r, i) => a + (checked.includes(i) ? r.points : 0), 0);
}

export function summarize(set: ExamSet, checks: Record<string, number[]>) {
  const bySection = set.sections
    .filter((s) => s.questions.length)
    .map((s) => ({
      id: s.id,
      title: s.title,
      got: s.questions.reduce((a, q) => a + questionScore(q, checks[q.id]), 0),
      max: s.questions.reduce((a, q) => a + q.points, 0),
    }));
  const qs = set.sections.flatMap((s) => s.questions);
  const byObjective = objectiveIds
    .map((o: ObjectiveId) => {
      const list = qs.filter((q) => q.objective === o);
      return {
        objective: o,
        got: list.reduce((a, q) => a + questionScore(q, checks[q.id]), 0),
        max: list.reduce((a, q) => a + q.points, 0),
      };
    })
    .filter((x) => x.max > 0);
  const got = bySection.reduce((a, s) => a + s.got, 0);
  const max = bySection.reduce((a, s) => a + s.max, 0);
  const graded = qs.filter((q) => (checks[q.id] ?? []).length > 0).length;
  return { bySection, byObjective, got, max, graded, totalQuestions: qs.length };
}

export const pct = (got: number, max: number) => (max ? Math.round((got / max) * 100) : 0);
