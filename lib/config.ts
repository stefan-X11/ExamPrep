// Change these in one place.
export const APP_NAME = "ExamReady NG";
export const APP_TAGLINE = "Practice and mock CBT for JAMB and other exams";

// Real JAMB UTME: 180 questions in 120 minutes.
export const MINUTES_PER_QUESTION = 120 / 180;

// Questions per subject in a full mock. English has 60, the others 40.
export const MOCK_TARGETS: Record<string, number> = { english: 60 };
export const DEFAULT_MOCK_TARGET = 40;

// A JAMB candidate writes 4 subjects: English plus three others.
export const MAX_MOCK_SUBJECTS = 4;
