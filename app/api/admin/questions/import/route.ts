import { NextResponse } from "next/server";
import { parseAdminQuestionImport, MAX_QUESTION_IMPORT_COUNT } from "@/lib/admin-question-import";
import { getAdminContext } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export async function POST(request: Request) {
  const admin = await getAdminContext();
  if (!admin.service) {
    const message = admin.status === 401 ? "Sign in as an administrator." : admin.status === 403 ? "Administrator access is required." : "Server-side Supabase service key is not configured.";
    return NextResponse.json({ error: message }, { status: admin.status });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Upload a JSON file using multipart form data." }, { status: 400 });
  }
  const file = formData.get("file");
  if (!(file instanceof File) || !file.name.toLowerCase().endsWith(".json")) {
    return NextResponse.json({ error: "Choose a .json question file." }, { status: 400 });
  }
  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "Question JSON files must be 5 MB or smaller." }, { status: 413 });
  }

  let contents: unknown;
  try {
    contents = JSON.parse(await file.text());
  } catch {
    return NextResponse.json({ error: "The uploaded file is not valid JSON." }, { status: 400 });
  }

  const imported = parseAdminQuestionImport(contents);
  if (imported.error) {
    return NextResponse.json({
      error: imported.error,
      invalidRows: imported.invalidRows,
      maxQuestions: MAX_QUESTION_IMPORT_COUNT,
    }, { status: 400 });
  }

  const { data, error } = await admin.service
    .from("questions")
    .upsert(imported.questions, { onConflict: "id", ignoreDuplicates: true })
    .select("id");
  if (error) {
    console.error("Could not import admin questions:", { code: error.code, message: error.message });
    return NextResponse.json({ error: "Could not import questions. Check the Supabase service key and migration." }, { status: 503 });
  }

  const inserted = data?.length ?? 0;
  return NextResponse.json({
    inserted,
    skippedDuplicates: imported.duplicateIds + imported.questions.length - inserted,
  }, { headers: { "Cache-Control": "private, no-store" } });
}
