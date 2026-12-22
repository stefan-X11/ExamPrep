import { OPTION_KEYS, type OptionKey, type Question } from "./types";

export type AdminQuestion = Question & {
  subject: string;
  passage?: string | null;
  is_published: boolean;
};

export function parseAdminQuestion(value: unknown): AdminQuestion | null {
  if (!value || typeof value !== "object") return null;
  const input = value as Record<string, unknown>;
  const options = input.options;
  if (!options || typeof options !== "object") return null;
  const optionRecord = options as Record<string, unknown>;
  if (!OPTION_KEYS.every((key) => typeof optionRecord[key] === "string" && optionRecord[key].trim().length > 0)) return null;
  if (!OPTION_KEYS.every((key) => (optionRecord[key] as string).length <= 10_000)) return null;
  if (typeof input.id !== "string" || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}$/.test(input.id)) return null;
  if (typeof input.subject !== "string" || !/^[a-z0-9-]{1,48}$/.test(input.subject)) return null;
  if (typeof input.number !== "number" || !Number.isInteger(input.number) || input.number < 1 || input.number > 100_000) return null;
  if (typeof input.question !== "string" || input.question.trim().length === 0 || input.question.length > 10_000) return null;
  if (typeof input.topic !== "string" || input.topic.trim().length === 0 || input.topic.length > 120) return null;
  if (typeof input.answer !== "string" || !OPTION_KEYS.includes(input.answer as OptionKey)) return null;
  if (
    input.status !== undefined &&
    !["draft", "unverified", "reviewed", "published", "sample"].includes(String(input.status))
  ) return null;
  for (const key of ["explanation", "image", "passage_id", "passage"]) {
    const field = input[key];
    if (field !== undefined && field !== null && (typeof field !== "string" || field.length > 20_000)) return null;
  }
  if (
    input.year !== undefined &&
    input.year !== null &&
    (typeof input.year !== "number" || !Number.isInteger(input.year) || input.year < 1900 || input.year > 2100)
  ) return null;

  const status = (input.status as Question["status"] | undefined) ?? "published";
  return {
    id: input.id,
    subject: input.subject,
    number: input.number,
    topic: input.topic.trim(),
    question: input.question.trim(),
    options: {
      A: String(optionRecord.A).trim(),
      B: String(optionRecord.B).trim(),
      C: String(optionRecord.C).trim(),
      D: String(optionRecord.D).trim(),
    },
    answer: input.answer as OptionKey,
    explanation: typeof input.explanation === "string" ? input.explanation : undefined,
    image: typeof input.image === "string" ? input.image : null,
    passage_id: typeof input.passage_id === "string" ? input.passage_id : null,
    passage: typeof input.passage === "string" ? input.passage : null,
    year: typeof input.year === "number" ? input.year : null,
    status,
    is_published: status === "published" || status === "reviewed" || status === "sample",
  };
}
