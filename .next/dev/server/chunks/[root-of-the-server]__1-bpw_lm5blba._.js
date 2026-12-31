module.exports=[(()=>{"use strict";return["[project]/app/api/admin/questions/import/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "POST",
    ()=>POST,
    "dynamic",
    ()=>dynamic
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$admin$2d$question$2d$import$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/admin-question-import.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$admin$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/supabase/admin.ts [app-route] (ecmascript)");
;
;
;
const dynamic = "force-dynamic";
const MAX_FILE_SIZE = 5 * 1024 * 1024;
async function POST(request) {
    const admin = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$admin$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAdminContext"])();
    if (!admin.service) {
        const message = admin.status === 401 ? "Sign in as an administrator." : admin.status === 403 ? "Administrator access is required." : "Server-side Supabase service key is not configured.";
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: message
        }, {
            status: admin.status
        });
    }
    let formData;
    try {
        formData = await request.formData();
    } catch  {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Upload a JSON file using multipart form data."
        }, {
            status: 400
        });
    }
    const file = formData.get("file");
    if (!(file instanceof File) || !file.name.toLowerCase().endsWith(".json")) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Choose a .json question file."
        }, {
            status: 400
        });
    }
    if (file.size > MAX_FILE_SIZE) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Question JSON files must be 5 MB or smaller."
        }, {
            status: 413
        });
    }
    let contents;
    try {
        contents = JSON.parse(await file.text());
    } catch  {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "The uploaded file is not valid JSON."
        }, {
            status: 400
        });
    }
    const imported = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$admin$2d$question$2d$import$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["parseAdminQuestionImport"])(contents);
    if (imported.error) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: imported.error,
            invalidRows: imported.invalidRows,
            maxQuestions: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$admin$2d$question$2d$import$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["MAX_QUESTION_IMPORT_COUNT"]
        }, {
            status: 400
        });
    }
    const { data, error } = await admin.service.from("questions").upsert(imported.questions, {
        onConflict: "id",
        ignoreDuplicates: true
    }).select("id");
    if (error) {
        console.error("Could not import admin questions:", {
            code: error.code,
            message: error.message
        });
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Could not import questions. Check the Supabase service key and migration."
        }, {
            status: 503
        });
    }
    const inserted = data?.length ?? 0;
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        inserted,
        skippedDuplicates: imported.duplicateIds + imported.questions.length - inserted
    }, {
        headers: {
            "Cache-Control": "private, no-store"
        }
    });
}
}),"[project]/lib/admin-question-import.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "MAX_QUESTION_IMPORT_COUNT",
    ()=>MAX_QUESTION_IMPORT_COUNT,
    "parseAdminQuestionImport",
    ()=>parseAdminQuestionImport
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$admin$2d$question$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/admin-question.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$subjects$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/subjects.ts [app-route] (ecmascript)");
;
;
const MAX_QUESTION_IMPORT_COUNT = 1000;
function isRecord(value) {
    return !!value && typeof value === "object" && !Array.isArray(value);
}
function isQuestionYear(value) {
    return typeof value === "number" && Number.isInteger(value) && value >= 1900 && value <= 2100;
}
function resolveSubject(value) {
    if (typeof value !== "string") return null;
    const normalized = value.trim().toLowerCase();
    return __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$subjects$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["SUBJECTS"].find((subject)=>subject.slug.toLowerCase() === normalized || subject.name.toLowerCase() === normalized)?.slug ?? null;
}
function invalidImport(error) {
    return {
        questions: [],
        duplicateIds: 0,
        invalidRows: [],
        error
    };
}
function parseAdminQuestionImport(value) {
    let rows;
    if (Array.isArray(value)) {
        rows = [];
        for (const item of value){
            if (isRecord(item) && Array.isArray(item.questions)) {
                for (const question of item.questions){
                    rows.push({
                        value: question,
                        defaultSubject: item.subject,
                        defaultYear: item.year,
                        rawPassages: item.passages
                    });
                }
            } else if (isRecord(item) && "questions" in item) {
                return invalidImport("A question pack in the array must have a questions array.");
            } else {
                rows.push({
                    value: item
                });
            }
        }
    } else if (isRecord(value) && Array.isArray(value.questions)) {
        rows = value.questions.map((question)=>({
                value: question,
                defaultSubject: value.subject,
                defaultYear: value.year,
                rawPassages: value.passages
            }));
    } else if (isRecord(value) && "questions" in value) {
        return invalidImport("The question pack must have a questions array.");
    } else if (isRecord(value)) {
        rows = [
            {
                value
            }
        ];
    } else {
        return invalidImport("Upload a question pack or an array of question objects.");
    }
    if (rows.length === 0) return invalidImport("The JSON file contains no questions.");
    if (rows.length > MAX_QUESTION_IMPORT_COUNT) {
        return invalidImport(`A single import can contain at most ${MAX_QUESTION_IMPORT_COUNT} questions.`);
    }
    const questions = [];
    const seenIds = new Set();
    const invalidRows = [];
    let duplicateIds = 0;
    rows.forEach((row, index)=>{
        const { value, defaultSubject, defaultYear, rawPassages } = row;
        if (!isRecord(value)) {
            invalidRows.push(index + 1);
            return;
        }
        if (defaultYear !== undefined && defaultYear !== null && !isQuestionYear(defaultYear)) {
            invalidRows.push(index + 1);
            return;
        }
        const passages = new Map();
        if (Array.isArray(rawPassages)) {
            for (const passage of rawPassages){
                if (isRecord(passage) && typeof passage.id === "string" && typeof passage.text === "string") {
                    passages.set(passage.id, passage.text);
                }
            }
        }
        const subject = resolveSubject(value.subject ?? defaultSubject);
        const passageId = typeof value.passage_id === "string" ? value.passage_id : null;
        const question = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$admin$2d$question$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["parseAdminQuestion"])({
            ...value,
            subject,
            year: value.year ?? defaultYear ?? null,
            passage: value.passage ?? (passageId ? passages.get(passageId) : null)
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
        ...invalidRows.length ? {
            error: "Some question rows are invalid. Check the listed row numbers."
        } : {}
    };
}
}),"[project]/lib/admin-question.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "parseAdminQuestion",
    ()=>parseAdminQuestion
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/types.ts [app-route] (ecmascript)");
;
function parseAdminQuestion(value) {
    if (!value || typeof value !== "object") return null;
    const input = value;
    const options = input.options;
    if (!options || typeof options !== "object") return null;
    const optionRecord = options;
    if (!__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["OPTION_KEYS"].every((key)=>typeof optionRecord[key] === "string" && optionRecord[key].trim().length > 0)) return null;
    if (!__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["OPTION_KEYS"].every((key)=>optionRecord[key].length <= 10_000)) return null;
    if (typeof input.id !== "string" || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}$/.test(input.id)) return null;
    if (typeof input.subject !== "string" || !/^[a-z0-9-]{1,48}$/.test(input.subject)) return null;
    if (typeof input.number !== "number" || !Number.isInteger(input.number) || input.number < 1 || input.number > 100_000) return null;
    if (typeof input.question !== "string" || input.question.trim().length === 0 || input.question.length > 10_000) return null;
    if (typeof input.topic !== "string" || input.topic.trim().length === 0 || input.topic.length > 120) return null;
    if (typeof input.answer !== "string" || !__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["OPTION_KEYS"].includes(input.answer)) return null;
    if (input.status !== undefined && ![
        "draft",
        "unverified",
        "reviewed",
        "published",
        "sample"
    ].includes(String(input.status))) return null;
    for (const key of [
        "explanation",
        "image",
        "passage_id",
        "passage"
    ]){
        const field = input[key];
        if (field !== undefined && field !== null && (typeof field !== "string" || field.length > 20_000)) return null;
    }
    if (input.year !== undefined && input.year !== null && (typeof input.year !== "number" || !Number.isInteger(input.year) || input.year < 1900 || input.year > 2100)) return null;
    const status = input.status ?? "published";
    return {
        id: input.id,
        subject: input.subject,
        number: input.number,
        topic: input.topic.trim(),
        question: input.question.trim(),
        options: {
            A: String(optionRecord.A).trim(),
            B: String(optionRecord.B).trim(),
            C: String(optionRecord.C).trim(),
            D: String(optionRecord.D).trim()
        },
        answer: input.answer,
        explanation: typeof input.explanation === "string" ? input.explanation : undefined,
        image: typeof input.image === "string" ? input.image : null,
        passage_id: typeof input.passage_id === "string" ? input.passage_id : null,
        passage: typeof input.passage === "string" ? input.passage : null,
        year: typeof input.year === "number" ? input.year : null,
        status,
        is_published: status === "published" || status === "reviewed" || status === "sample"
    };
}
}),"[project]/lib/subjects.ts [app-route] (ecmascript)",((__turbopack_context__) => {


// Display details for each subject slug. Private seed data lives in data/question-bank/.
__turbopack_context__.s([
    "SUBJECTS",
    ()=>SUBJECTS,
    "subjectMeta",
    ()=>subjectMeta,
    "subjectName",
    ()=>subjectName
]);
const SUBJECTS = [
    {
        slug: "english",
        name: "Use of English",
        emoji: "📖",
        compulsory: true
    },
    {
        slug: "mathematics",
        name: "Mathematics",
        emoji: "➗"
    },
    {
        slug: "biology",
        name: "Biology",
        emoji: "🧬"
    },
    {
        slug: "chemistry",
        name: "Chemistry",
        emoji: "⚗️"
    }
];
function subjectMeta(slug) {
    return SUBJECTS.find((s)=>s.slug === slug) ?? {
        slug,
        name: slug.charAt(0).toUpperCase() + slug.slice(1),
        emoji: "📚"
    };
}
function subjectName(slug) {
    return subjectMeta(slug).name;
}
}),"[project]/lib/supabase/admin.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "getAdminContext",
    ()=>getAdminContext
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2d$config$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/supabase/server-config.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/supabase/server.ts [app-route] (ecmascript)");
;
;
async function getAdminContext() {
    const { user } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAuthenticatedUser"])();
    if (!user) return {
        user: null,
        service: null,
        status: 401
    };
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2d$config$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isAdminEmail"])(user.email)) return {
        user,
        service: null,
        status: 403
    };
    const service = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getSupabaseServiceClient"])();
    if (!service) return {
        user,
        service: null,
        status: 503
    };
    return {
        user,
        service,
        status: 200
    };
}
}),"[project]/lib/supabase/config.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "getPublicSupabaseConfig",
    ()=>getPublicSupabaseConfig
]);
function getPublicSupabaseConfig() {
    const url = ("TURBOPACK compile-time value", "https://uhqbixecxyxruujvtphw.supabase.co");
    const key = ("TURBOPACK compile-time value", "sb_publishable_UbX8LPSa-LyMAJ1mlhcD_w_3GXc1g3l") ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    return ("TURBOPACK compile-time truthy", 1) ? {
        url,
        key
    } : "TURBOPACK unreachable";
}
}),"[project]/lib/supabase/server-config.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "getServiceRoleKey",
    ()=>getServiceRoleKey,
    "isAdminEmail",
    ()=>isAdminEmail
]);
;
function getServiceRoleKey() {
    return process.env.SUPABASE_SERVICE_ROLE_KEY ?? null;
}
function isAdminEmail(email) {
    if (!email) return false;
    const allowlist = (process.env.ADMIN_EMAILS ?? "").split(",").map((value)=>value.trim().toLowerCase()).filter(Boolean);
    return allowlist.includes(email.trim().toLowerCase());
}
}),"[project]/lib/supabase/server.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "getAuthenticatedUser",
    ()=>getAuthenticatedUser,
    "getSupabaseServerClient",
    ()=>getSupabaseServerClient,
    "getSupabaseServiceClient",
    ()=>getSupabaseServiceClient
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$createServerClient$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@supabase/ssr/dist/module/createServerClient.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$supabase$2d$js$2f$dist$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@supabase/supabase-js/dist/index.mjs [app-route] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/headers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$config$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/supabase/config.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2d$config$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/supabase/server-config.ts [app-route] (ecmascript)");
;
;
;
;
;
;
async function getSupabaseServerClient() {
    const config = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$config$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getPublicSupabaseConfig"])();
    if (!config) return null;
    const cookieStore = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cookies"])();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$createServerClient$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["createServerClient"])(config.url, config.key, {
        cookies: {
            getAll () {
                return cookieStore.getAll();
            },
            setAll (cookiesToSet) {
                for (const { name, value, options } of cookiesToSet){
                    cookieStore.set(name, value, options);
                }
            }
        }
    });
}
function getSupabaseServiceClient() {
    const config = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$config$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getPublicSupabaseConfig"])();
    const serviceRoleKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2d$config$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getServiceRoleKey"])();
    if (!config || !serviceRoleKey) return null;
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$supabase$2d$js$2f$dist$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__["createClient"])(config.url, serviceRoleKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    });
}
async function getAuthenticatedUser() {
    const supabase = await getSupabaseServerClient();
    if (!supabase) return {
        supabase: null,
        user: null
    };
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return {
        supabase,
        user: null
    };
    return {
        supabase,
        user: data.user
    };
}
}),"[project]/lib/types.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "OPTION_KEYS",
    ()=>OPTION_KEYS
]);
const OPTION_KEYS = [
    "A",
    "B",
    "C",
    "D"
];
})]})(),"[externals]/crypto [external] (crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),"[externals]/node:stream [external] (node:stream, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),"[externals]/path [external] (path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__1-bpw_lm5blba._.js.map