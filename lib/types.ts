export type OptionKey = "A" | "B" | "C" | "D";
export const OPTION_KEYS: OptionKey[] = ["A", "B", "C", "D"];

export interface Question {
  id: string;
  number: number;
  topic: string;
  question: string;
  options: Record<OptionKey, string>;
  answer: OptionKey;
  explanation?: string;
  image?: string | null;
  passage_id?: string | null;
  year?: number | null;
  status?: "draft" | "unverified" | "reviewed" | "published" | "sample";
}

export interface Passage {
  id: string;
  text: string;
}

export interface QuestionPack {
  subject: string;
  exam: string;
  year: number | null;
  passages?: Passage[];
  questions: Question[];
}

export interface IndexSubject {
  slug: string;
  name: string;
  count: number;
  sample: boolean;
  topics: { name: string; count: number }[];
}

export interface QuestionIndex {
  generatedAt: string;
  subjects: IndexSubject[];
}

export type Mode = "mock" | "practice";

/** A question as stored inside a running session (self-contained, works offline). */
export interface SessionQuestion extends Question {
  subject: string;
  passage?: string | null;
}

export interface Session {
  id: string;
  mode: Mode;
  subjects: string[];
  questions: SessionQuestion[];
  answers: Record<string, OptionKey>;
  flagged: Record<string, boolean>;
  current: number;
  startedAt: number;
  endsAt: number | null;
  finishedAt: number | null;
}

export interface Attempt {
  id: string;
  issueId?: string;
  mode: Mode;
  date: number;
  subjects: string[];
  total: number;
  correct: number;
  answered: number;
  durationSec: number;
  jamb: { score: number; max: number } | null;
}
