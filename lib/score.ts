import type { Session } from "./types";

export interface TopicScore {
  key: string;
  subject: string;
  topic: string;
  correct: number;
  total: number;
}

export interface Score {
  total: number;
  correct: number;
  answered: number;
  wrong: number;
  unanswered: number;
  percent: number;
  bySubject: Record<string, { correct: number; total: number; answered: number }>;
  byTopic: TopicScore[];
  jamb: { score: number; max: number } | null;
}

export function scoreSession(session: Session): Score {
  const bySubject: Score["bySubject"] = {};
  const topicMap = new Map<string, TopicScore>();
  let correct = 0;
  let answered = 0;

  for (const q of session.questions) {
    const chosen = session.answers[q.id];
    const isCorrect = chosen === q.answer;
    if (chosen) answered++;
    if (isCorrect) correct++;

    const s = (bySubject[q.subject] ??= { correct: 0, total: 0, answered: 0 });
    s.total++;
    if (chosen) s.answered++;
    if (isCorrect) s.correct++;

    const key = `${q.subject}::${q.topic}`;
    const t = topicMap.get(key) ?? { key, subject: q.subject, topic: q.topic, correct: 0, total: 0 };
    t.total++;
    if (isCorrect) t.correct++;
    topicMap.set(key, t);
  }

  const total = session.questions.length;

  // JAMB-style: each subject is scaled to 100, so four subjects give a score out of 400.
  let jamb: Score["jamb"] = null;
  if (session.mode === "mock") {
    const subjects = Object.values(bySubject);
    const score = subjects.reduce((sum, s) => sum + (s.total ? Math.round((s.correct / s.total) * 100) : 0), 0);
    jamb = { score, max: subjects.length * 100 };
  }

  return {
    total,
    correct,
    answered,
    wrong: answered - correct,
    unanswered: total - answered,
    percent: total ? Math.round((correct / total) * 100) : 0,
    bySubject,
    byTopic: Array.from(topicMap.values()),
    jamb,
  };
}
