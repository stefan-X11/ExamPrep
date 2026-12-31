module.exports=[(()=>{"use strict";return["[project]/app/api/attempts/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "GET",
    ()=>GET,
    "POST",
    ()=>POST,
    "dynamic",
    ()=>dynamic
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/supabase/server.ts [app-route] (ecmascript)");
;
;
const dynamic = "force-dynamic";
async function GET() {
    const { supabase, user } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAuthenticatedUser"])();
    if (!supabase) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        error: "Supabase is not configured."
    }, {
        status: 503
    });
    if (!user) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        error: "Sign in to view your history."
    }, {
        status: 401
    });
    const { data, error } = await supabase.from("attempts").select("id, mode, attempted_at, subjects, total, correct, answered, duration_sec, jamb").eq("user_id", user.id).order("attempted_at", {
        ascending: false
    }).limit(100);
    if (error) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        error: "Could not load your history."
    }, {
        status: 503
    });
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        attempts: data
    }, {
        headers: {
            "Cache-Control": "private, no-store"
        }
    });
}
async function POST(request) {
    const { user } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAuthenticatedUser"])();
    if (!user) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        error: "Sign in to save your attempt."
    }, {
        status: 401
    });
    let body;
    try {
        body = await request.json();
    } catch  {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Request body must be valid JSON."
        }, {
            status: 400
        });
    }
    if (!body || typeof body !== "object") {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Invalid attempt."
        }, {
            status: 400
        });
    }
    const attempt = body;
    const id = typeof attempt.id === "string" ? attempt.id : "";
    const issueId = typeof attempt.issueId === "string" ? attempt.issueId : "";
    const mode = attempt.mode;
    const subjects = attempt.subjects;
    const total = attempt.total;
    const correct = attempt.correct;
    const answered = attempt.answered;
    const durationSec = attempt.durationSec;
    const date = attempt.date;
    const jamb = attempt.jamb;
    if (!/^[a-zA-Z0-9_-]{1,80}$/.test(id) || !/^[0-9a-f-]{36}$/i.test(issueId) || mode !== "mock" && mode !== "practice" || !Array.isArray(subjects) || subjects.length < 1 || subjects.length > 4 || !subjects.every((subject)=>typeof subject === "string" && subject.length <= 48) || typeof total !== "number" || !Number.isInteger(total) || total < 1 || total > 20 || typeof correct !== "number" || !Number.isInteger(correct) || correct < 0 || correct > total || typeof answered !== "number" || !Number.isInteger(answered) || answered < 0 || answered > total || typeof durationSec !== "number" || !Number.isInteger(durationSec) || durationSec < 0 || durationSec > 86_400 || typeof date !== "number" || !Number.isFinite(date) || Math.abs(Date.now() - date) > 7 * 24 * 60 * 60 * 1000) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Invalid attempt data."
        }, {
            status: 400
        });
    }
    if (jamb !== null && jamb !== undefined) {
        if (typeof jamb !== "object" || typeof jamb.score !== "number" || typeof jamb.max !== "number") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: "Invalid score data."
            }, {
                status: 400
            });
        }
    }
    const service = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getSupabaseServiceClient"])();
    if (!service) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Server-side Supabase service key is not configured."
        }, {
            status: 503
        });
    }
    const { data: issue, error: issueError } = await service.from("question_issues").select("question_count").eq("id", issueId).eq("user_id", user.id).maybeSingle();
    if (issueError) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        error: "Could not verify the issued question session."
    }, {
        status: 503
    });
    if (!issue || total > issue.question_count) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "This attempt does not match a question session issued to your account."
        }, {
            status: 403
        });
    }
    const attemptRow = {
        id,
        issue_id: issueId,
        user_id: user.id,
        mode,
        attempted_at: new Date(date).toISOString(),
        subjects,
        total,
        correct,
        answered,
        duration_sec: durationSec,
        jamb: jamb ?? null
    };
    const { error } = await service.from("attempts").insert(attemptRow);
    if (error) {
        if (error.code === "23505") {
            const { data: existing, error: readError } = await service.from("attempts").select("id").eq("id", id).eq("user_id", user.id).maybeSingle();
            if (!readError && existing) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                saved: true,
                duplicate: true
            });
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Could not save your attempt."
        }, {
            status: 503
        });
    }
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        saved: true
    }, {
        status: 201
    });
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

//# sourceMappingURL=%5Broot-of-the-server%5D__20db2patgco-z._.js.map