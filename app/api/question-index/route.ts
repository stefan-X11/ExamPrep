import { NextResponse } from "next/server";
import { getAuthenticatedUser, getSupabaseServiceClient } from "@/lib/supabase/server";
import { subjectMeta, SUBJECTS } from "@/lib/subjects";

export const dynamic = "force-dynamic";

export async function GET() {
  const { user } = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: "Sign in to browse the question bank." }, { status: 401 });
  const service = getSupabaseServiceClient();
  if (!service) return NextResponse.json({ error: "Server-side Supabase service key is not configured." }, { status: 503 });

  const data: { subject: string; topic: string; status: string }[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data: batch, error } = await service
      .from("questions")
      .select("subject, topic, status")
      .eq("is_published", true)
      .in("status", ["published", "reviewed", "sample"])
      .range(offset, offset + 999);
    if (error) return NextResponse.json({ error: "Could not load the question list." }, { status: 503 });
    data.push(...(batch ?? []));
    if (!batch || batch.length < 1000) break;
  }

  const grouped = new Map<string, Map<string, number>>();
  const sampleBySubject = new Map<string, boolean>();
  for (const row of data ?? []) {
    let topics = grouped.get(row.subject);
    if (!topics) {
      topics = new Map();
      grouped.set(row.subject, topics);
      sampleBySubject.set(row.subject, true);
    }
    const topic = row.topic || "General";
    topics.set(topic, (topics.get(topic) ?? 0) + 1);
    if (row.status !== "sample") sampleBySubject.set(row.subject, false);
  }

  const rank = (slug: string) => {
    const index = SUBJECTS.findIndex((subject) => subject.slug === slug);
    return index === -1 ? SUBJECTS.length : index;
  };
  const subjects = [...grouped.entries()]
    .map(([slug, topics]) => ({
      slug,
      name: subjectMeta(slug).name,
      count: [...topics.values()].reduce((sum, count) => sum + count, 0),
      sample: sampleBySubject.get(slug) ?? false,
      topics: [...topics.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .sort((a, b) => rank(a.slug) - rank(b.slug) || a.name.localeCompare(b.name));

  return NextResponse.json({ generatedAt: new Date().toISOString(), subjects }, { headers: { "Cache-Control": "private, no-store" } });
}
