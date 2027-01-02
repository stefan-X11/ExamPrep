// Display details for each subject slug. Private seed data lives in data/question-bank/.
export interface SubjectMeta {
  slug: string;
  name: string;
  emoji: string;
  faculty: Faculty;
  compulsory?: boolean;
}

export const FACULTIES = [
  "Science",
  "Arts/Humanities & Languages",
  "Commercial/Social Sciences",
] as const;

export type Faculty = (typeof FACULTIES)[number] | "Other subjects";

export const SUBJECTS: SubjectMeta[] = [
  { slug: "english", name: "Use of English", emoji: "📖", faculty: "Arts/Humanities & Languages", compulsory: true },
  { slug: "mathematics", name: "Mathematics", emoji: "➗", faculty: "Science" },
  { slug: "biology", name: "Biology", emoji: "🧬", faculty: "Science" },
  { slug: "chemistry", name: "Chemistry", emoji: "⚗️", faculty: "Science" },
];

const FACULTY_BY_SLUG: Record<string, Faculty> = {
  accounting: "Commercial/Social Sciences",
  arabic: "Arts/Humanities & Languages",
  "agricultural-science": "Science",
  commerce: "Commercial/Social Sciences",
  "computer-studies": "Science",
  "civic-education": "Commercial/Social Sciences",
  crs: "Arts/Humanities & Languages",
  economics: "Commercial/Social Sciences",
  english: "Arts/Humanities & Languages",
  french: "Arts/Humanities & Languages",
  geography: "Commercial/Social Sciences",
  government: "Commercial/Social Sciences",
  hausa: "Arts/Humanities & Languages",
  history: "Arts/Humanities & Languages",
  igbo: "Arts/Humanities & Languages",
  irs: "Arts/Humanities & Languages",
  literature: "Arts/Humanities & Languages",
  "literature-in-english": "Arts/Humanities & Languages",
  mathematics: "Science",
  physics: "Science",
  "social-studies": "Commercial/Social Sciences",
  yoruba: "Arts/Humanities & Languages",
};

export function facultyForSubject(slug: string): Faculty {
  return SUBJECTS.find((subject) => subject.slug === slug)?.faculty
    ?? FACULTY_BY_SLUG[slug.toLowerCase().replaceAll("_", "-")]
    ?? "Other subjects";
}

export function subjectMeta(slug: string): SubjectMeta {
  return (
    SUBJECTS.find((s) => s.slug === slug) ?? {
      slug,
      name: slug.charAt(0).toUpperCase() + slug.slice(1),
      emoji: "📚",
      faculty: facultyForSubject(slug),
    }
  );
}

export function subjectName(slug: string): string {
  return subjectMeta(slug).name;
}
