export interface QuestionRequest {
  mode: "mock" | "practice";
  subjects: string[];
  topic: string | null;
  count: number;
}

export function parseQuestionRequest(value: unknown): QuestionRequest | null {
  if (!value || typeof value !== "object") return null;
  const input = value as Record<string, unknown>;
  if (input.mode !== "mock" && input.mode !== "practice") return null;
  if (
    !Array.isArray(input.subjects) ||
    input.subjects.length < 1 ||
    input.subjects.length > 4 ||
    !Array.from(input.subjects).every((subject) => typeof subject === "string" && /^[a-z0-9-]{1,48}$/.test(subject))
  ) {
    return null;
  }
  if (new Set(input.subjects).size !== input.subjects.length) return null;

  const count = input.count;
  if (typeof count !== "number" || !Number.isInteger(count) || count < 0 || count > 200) return null;
  const topic = input.topic;
  if (topic !== undefined && topic !== null && (typeof topic !== "string" || topic.length > 120)) return null;

  return {
    mode: input.mode,
    subjects: input.subjects,
    topic: typeof topic === "string" && topic.length > 0 ? topic : null,
    count,
  };
}
