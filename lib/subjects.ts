// Display details for each subject slug. The question files themselves live in public/data/<slug>.json.
export interface SubjectMeta {
  slug: string;
  name: string;
  emoji: string;
  compulsory?: boolean;
}

export const SUBJECTS: SubjectMeta[] = [
  { slug: "english", name: "Use of English", emoji: "📖", compulsory: true },
  { slug: "mathematics", name: "Mathematics", emoji: "➗" },
  { slug: "biology", name: "Biology", emoji: "🧬" },
  { slug: "chemistry", name: "Chemistry", emoji: "⚗️" },
];

export function subjectMeta(slug: string): SubjectMeta {
  return (
    SUBJECTS.find((s) => s.slug === slug) ?? {
      slug,
      name: slug.charAt(0).toUpperCase() + slug.slice(1),
      emoji: "📚",
    }
  );
}

export function subjectName(slug: string): string {
  return subjectMeta(slug).name;
}
