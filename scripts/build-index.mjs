// Validates private seed question files and writes public/data/index.json
// (subject list, question counts, topics only). Runs before dev and build.
// If any question is broken, it stops, so a bad answer key never reaches students.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = join(process.cwd(), "data", "question-bank");
const publicDir = join(process.cwd(), "public", "data");
const files = readdirSync(dir)
  .filter((f) => f.endsWith(".json") && f !== "index.json")
  .sort();

const problems = [];
const seenIds = new Set();
const subjects = [];

for (const file of files) {
  const slug = file.replace(/\.json$/, "");
  const pack = JSON.parse(readFileSync(join(dir, file), "utf8"));
  const topics = new Map();

  for (const q of pack.questions ?? []) {
    const where = `${file} #${q.number ?? "?"}`;
    if (!q.id) problems.push(`${where}: missing id`);
    else if (seenIds.has(q.id)) problems.push(`${where}: duplicate id ${q.id}`);
    else seenIds.add(q.id);

    if (!q.question || !String(q.question).trim()) problems.push(`${where}: empty question`);
    for (const k of ["A", "B", "C", "D"]) {
      if (!q.options || !String(q.options[k] ?? "").trim()) problems.push(`${where}: option ${k} is empty`);
    }
    if (!["A", "B", "C", "D"].includes(q.answer)) problems.push(`${where}: answer must be A, B, C or D`);
    const topic = q.topic || "General";
    topics.set(topic, (topics.get(topic) ?? 0) + 1);
  }

  subjects.push({
    slug,
    name: pack.subject ?? slug,
    count: (pack.questions ?? []).length,
    topics: [...topics.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name)),
  });
}

if (problems.length) {
  console.error("Question data problems:\n - " + problems.join("\n - "));
  process.exit(1);
}

writeFileSync(
  join(publicDir, "index.json"),
  JSON.stringify({ generatedAt: new Date().toISOString(), subjects }, null, 2),
);
console.log(`Indexed ${subjects.length} subjects, ${subjects.reduce((n, s) => n + s.count, 0)} questions.`);
