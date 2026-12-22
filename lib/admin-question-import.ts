import { parseAdminQuestion, type AdminQuestion } from "./admin-question";
import { SUBJECTS } from "./subjects";

export const MAX_QUESTION_IMPORT_COUNT = 1000;

export interface AdminQuestionImportResult {
  questions: AdminQuestion[];
  duplicateIds: number;
  invalidRows: number[];
  error?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function isQuestionYear(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1900 && value <= 2100;
}

function resolveSubject(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  return SUBJECTS.find((subject) =>
    subject.slug.toLowerCase() === normalized || subject.name.toLowerCase() === normalized,
  )?.slug ?? null;
}

function invalidImport(error: string): AdminQuestionImportResult {
  return { questions: [], duplicateIds: 0, invalidRows: [], error };
}

export function parseAdminQuestionImport(value: unknown): AdminQuestionImportResult {
  let rows: unknown[];
  let defaultSubject: unknown;
  let defaultYear: unknown;
  let rawPassages: unknown;

  if (Array.isArray(value)) {
    rows = value;
  } else if (isRecord(value) && Array.isArray(value.questions)) {
    rows = value.questions;
    defaultSubject = value.subject;
    defaultYear = value.year;
    rawPassages = value.passages;
  } else if (isRecord(value) && "questions" in value) {
    return invalidImport("The question pack must have a questions array.");
  } else if (isRecord(value)) {
    rows = [value];
  } else {
    return invalidImport("Upload a question pack or an array of question objects.");
  }

  if (rows.length === 0) return invalidImport("The JSON file contains no questions.");
  if (rows.length > MAX_QUESTION_IMPORT_COUNT) {
    return invalidImport(`A single import can contain at most ${MAX_QUESTION_IMPORT_COUNT} questions.`);
  }
  if (defaultYear !== undefined && defaultYear !== null && !isQuestionYear(defaultYear)) {
    return invalidImport("The question pack year must be a whole year from 1900 to 2100.");
  }

  const passages = new Map<string, string>();
  if (Array.isArray(rawPassages)) {
    for (const passage of rawPassages) {
      if (isRecord(passage) && typeof passage.id === "string" && typeof passage.text === "string") {
        passages.set(passage.id, passage.text);
      }
    }
  }

  const questions: AdminQuestion[] = [];
  const seenIds = new Set<string>();
  const invalidRows: number[] = [];
  let duplicateIds = 0;

  rows.forEach((value, index) => {
    if (!isRecord(value)) {
      invalidRows.push(index + 1);
      return;
    }
    const subject = resolveSubject(value.subject ?? defaultSubject);
    const passageId = typeof value.passage_id === "string" ? value.passage_id : null;
    const question = parseAdminQuestion({
      ...value,
      subject,
      year: value.year ?? defaultYear ?? null,
      passage: value.passage ?? (passageId ? passages.get(passageId) : null),
    });
    if (!question) {
      invalidRows.push(index + 1);
      return;
    }
    if (seenIds.has(question.id)) {
      duplicateIds += 1;
      return;
    }
    seenIds.add(question.id);
    questions.push(question);
  });

  return {
    questions,
    duplicateIds,
    invalidRows,
    ...(invalidRows.length ? { error: "Some question rows are invalid. Check the listed row numbers." } : {}),
  };
}
