import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceRoleKey) {
  throw new Error("Set NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY before seeding.");
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const dataDirectory = join(process.cwd(), "data", "question-bank");
const files = readdirSync(dataDirectory).filter((file) => file.endsWith(".json")).sort();
const rows = [];

for (const file of files) {
  const subject = file.replace(/\.json$/, "");
  const pack = JSON.parse(readFileSync(join(dataDirectory, file), "utf8"));
  const passages = new Map((pack.passages ?? []).map((passage) => [passage.id, passage.text]));
  for (const [index, question] of (pack.questions ?? []).entries()) {
    const status = question.status ?? "published";
    if (status === "sample") continue;
    rows.push({
      id: question.id,
      subject,
      number: question.number ?? index + 1,
      topic: question.topic || "General",
      question: question.question,
      options: question.options,
      answer: question.answer,
      explanation: question.explanation ?? null,
      image: question.image ?? null,
      passage_id: question.passage_id ?? null,
      passage: question.passage_id ? passages.get(question.passage_id) ?? null : null,
      year: question.year ?? pack.year ?? null,
      status,
      is_published: ["published", "reviewed"].includes(status),
    });
  }
}

for (let offset = 0; offset < rows.length; offset += 200) {
  const { error } = await supabase.from("questions").upsert(rows.slice(offset, offset + 200), { onConflict: "id" });
  if (error) throw new Error(`Could not seed questions ${offset + 1}-${Math.min(offset + 200, rows.length)}: ${error.message}`);
}

console.log(`Imported ${rows.length} questions from ${files.length} subject files.`);
