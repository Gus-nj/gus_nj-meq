import { useCallback, useEffect, useState } from 'react';

const PREFIX = 'meq.';

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save<T>(key: string, value: T) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage full or blocked — app still works for this session */
  }
}

export function remove(key: string) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    /* ignore */
  }
}

/** useState that persists to localStorage */
export function useStored<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => load(key, fallback));
  useEffect(() => save(key, value), [key, value]);
  return [value, setValue] as const;
}

/* ---------- Exam attempts ---------- */

export interface Attempt {
  id: string;
  setId: string;
  startedAt: number;
  /** index of the current section; === sections.length when finished */
  sectionIndex: number;
  /** wall-clock ms when the current section ends (survives refresh) */
  sectionEndsAt: number;
  /** per-section time actually used (ms) */
  sectionUsedMs: Record<string, number>;
  answers: Record<string, string>;
  /** self-grading: question id → indexes of rubric items ticked */
  checks: Record<string, number[]>;
  finishedAt?: number;
  /** exam = timed & locked; guided = help allowed, no locking (for first-timers) */
  mode?: 'exam' | 'guided';
  /** exampod = one question per page like the real app; classic = whole section scrolls */
  skin?: 'exampod' | 'classic';
  starred?: Record<string, boolean>;
  /** text at last "Save" press (Exam Pod habit) */
  saved?: Record<string, string>;
  /** guided help level used per question: 1 structure, 2 rubric, 3 model answer */
  help?: Record<string, number>;
  confidence?: Record<string, 1 | 2 | 3>;
  /** "Appeal" notes on questions that felt ambiguous */
  appeals?: Record<string, string>;
  /** AI grading results per question */
  ai?: Record<string, import('./aiGrade').AiResult>;
}

export function listAttempts(): Attempt[] {
  return load<Attempt[]>('attempts', []);
}

export function saveAttempt(a: Attempt) {
  const all = listAttempts().filter((x) => x.id !== a.id);
  all.unshift(a);
  save('attempts', all.slice(0, 30));
}

export function deleteAttempt(id: string) {
  save(
    'attempts',
    listAttempts().filter((x) => x.id !== id),
  );
}

export function getAttempt(id: string): Attempt | undefined {
  return listAttempts().find((a) => a.id === id);
}

export function useAttempt(id: string) {
  const [attempt, setAttempt] = useState<Attempt | undefined>(() => getAttempt(id));
  const update = useCallback((fn: (a: Attempt) => Attempt) => {
    setAttempt((prev) => {
      if (!prev) return prev;
      const next = fn(prev);
      saveAttempt(next);
      return next;
    });
  }, []);
  return [attempt, update] as const;
}

/* ---------- Practice answers ---------- */

export interface PracticeState {
  answers: Record<string, string>;
  checks: Record<string, number[]>;
  revealed: Record<string, boolean>;
  ai?: Record<string, import('./aiGrade').AiResult>;
}

export const emptyPractice: PracticeState = { answers: {}, checks: {}, revealed: {} };

export function downloadFile(name: string, content: string, type = 'text/plain') {
  const blob = new Blob([content], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
