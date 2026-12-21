import { DEFAULT_MOCK_TARGET, MINUTES_PER_QUESTION, MOCK_TARGETS } from "./config";
import { SUBJECTS } from "./subjects";
import { OPTION_KEYS, type Question, type QuestionIndex, type QuestionPack, type SessionQuestion } from "./types";
import { shuffle } from "./utils";

const packCache = new Map<string, QuestionPack>();

export async function loadIndex(): Promise<QuestionIndex> {
  const res = await fetch("/data/index.json");
  if (!res.ok) throw new Error("Could not load the subject list");
  const index = (await res.json()) as QuestionIndex;
  // English first (it is compulsory), then the rest in the order listed in lib/subjects.ts.
  const rank = (slug: string) => {
    const i = SUBJECTS.findIndex((s) => s.slug === slug);
    return i === -1 ? SUBJECTS.length : i;
  };
  index.subjects.sort((a, b) => rank(a.slug) - rank(b.slug) || a.name.localeCompare(b.name));
  return index;
}

function isUsable(q: Question): boolean {
  return (
    !!q &&
    typeof q.question === "string" &&
    q.question.trim().length > 0 &&
    OPTION_KEYS.every((k) => typeof q.options?.[k] === "string" && q.options[k].trim().length > 0) &&
    OPTION_KEYS.includes(q.answer)
  );
}

/** Loads one subject file. The service worker keeps a copy, so this works offline after the first load. */
export async function loadPack(slug: string): Promise<QuestionPack> {
  const hit = packCache.get(slug);
  if (hit) return hit;
  const res = await fetch(`/data/${slug}.json`);
  if (!res.ok) throw new Error(`Could not load ${slug}`);
  const pack = (await res.json()) as QuestionPack;
  pack.questions = (pack.questions ?? []).filter(isUsable);
  packCache.set(slug, pack);
  return pack;
}

export function toSessionQuestions(pack: QuestionPack, slug: string): SessionQuestion[] {
  const passages = new Map((pack.passages ?? []).map((p) => [p.id, p.text]));
  return pack.questions.map((q) => ({
    ...q,
    subject: slug,
    passage: q.passage_id ? passages.get(q.passage_id) : undefined,
  }));
}

/** Shuffles questions but keeps questions that share a passage together and in order. */
export function shuffleKeepingPassages(questions: SessionQuestion[]): SessionQuestion[] {
  const units: SessionQuestion[][] = [];
  const groups = new Map<string, SessionQuestion[]>();
  for (const q of questions) {
    if (q.passage_id) {
      let g = groups.get(q.passage_id);
      if (!g) {
        g = [];
        groups.set(q.passage_id, g);
        units.push(g);
      }
      g.push(q);
    } else {
      units.push([q]);
    }
  }
  for (const g of groups.values()) g.sort((a, b) => a.number - b.number);
  return shuffle(units).flat();
}

export function mockTarget(slug: string): number {
  return MOCK_TARGETS[slug] ?? DEFAULT_MOCK_TARGET;
}

export function pickMockQuestions(pack: QuestionPack, slug: string): SessionQuestion[] {
  return shuffleKeepingPassages(toSessionQuestions(pack, slug)).slice(0, mockTarget(slug));
}

export function minutesFor(questionCount: number): number {
  return Math.max(5, Math.ceil(questionCount * MINUTES_PER_QUESTION));
}
