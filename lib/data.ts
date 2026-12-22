import { DEFAULT_MOCK_TARGET, MINUTES_PER_QUESTION, MOCK_TARGETS } from "./config";
import { SUBJECTS } from "./subjects";
import type { QuestionIndex } from "./types";

export async function loadIndex(): Promise<QuestionIndex> {
  let dynamicRes: Response | null = null;
  try {
    dynamicRes = await fetch("/api/question-index", { cache: "no-store" });
  } catch {
    // The public index contains metadata only and remains available offline.
  }
  let index: QuestionIndex;
  if (dynamicRes?.ok) {
    index = (await dynamicRes.json()) as QuestionIndex;
  } else {
    const publicIndex = await fetch("/data/index.json");
    if (!publicIndex.ok) throw new Error("Could not load the subject list");
    index = (await publicIndex.json()) as QuestionIndex;
  }
  // English first (it is compulsory), then the rest in the order listed in lib/subjects.ts.
  const rank = (slug: string) => {
    const i = SUBJECTS.findIndex((s) => s.slug === slug);
    return i === -1 ? SUBJECTS.length : i;
  };
  index.subjects.sort((a, b) => rank(a.slug) - rank(b.slug) || a.name.localeCompare(b.name));
  return index;
}

export function mockTarget(slug: string): number {
  return MOCK_TARGETS[slug] ?? DEFAULT_MOCK_TARGET;
}

export function minutesFor(questionCount: number): number {
  return Math.max(5, Math.ceil(questionCount * MINUTES_PER_QUESTION));
}
