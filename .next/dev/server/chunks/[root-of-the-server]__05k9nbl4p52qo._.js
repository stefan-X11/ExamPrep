module.exports=[(()=>{"use strict";return["[project]/app/api/question-index/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "GET",
    ()=>GET,
    "dynamic",
    ()=>dynamic
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/supabase/server.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$subjects$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/subjects.ts [app-route] (ecmascript)");
;
;
;
const dynamic = "force-dynamic";
async function GET() {
    const { user } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAuthenticatedUser"])();
    if (!user) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        error: "Sign in to browse the question bank."
    }, {
        status: 401
    });
    const service = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getSupabaseServiceClient"])();
    if (!service) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        error: "Server-side Supabase service key is not configured."
    }, {
        status: 503
    });
    const data = [];
    for(let offset = 0;; offset += 1000){
        const { data: batch, error } = await service.from("questions").select("subject, topic, status").eq("is_published", true).in("status", [
            "published",
            "reviewed",
            "sample"
        ]).range(offset, offset + 999);
        if (error) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Could not load the question list."
        }, {
            status: 503
        });
        data.push(...batch ?? []);
        if (!batch || batch.length < 1000) break;
    }
    const grouped = new Map();
    const sampleBySubject = new Map();
    for (const row of data ?? []){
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
    const rank = (slug)=>{
        const index = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$subjects$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["SUBJECTS"].findIndex((subject)=>subject.slug === slug);
        return index === -1 ? __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$subjects$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["SUBJECTS"].length : index;
    };
    const subjects = [
        ...grouped.entries()
    ].map(([slug, topics])=>({
            slug,
            name: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$subjects$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["subjectMeta"])(slug).name,
            count: [
                ...topics.values()
            ].reduce((sum, count)=>sum + count, 0),
            sample: sampleBySubject.get(slug) ?? false,
            topics: [
                ...topics.entries()
            ].map(([name, count])=>({
                    name,
                    count
                })).sort((a, b)=>a.name.localeCompare(b.name))
        })).sort((a, b)=>rank(a.slug) - rank(b.slug) || a.name.localeCompare(b.name));
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        generatedAt: new Date().toISOString(),
        subjects
    }, {
        headers: {
            "Cache-Control": "private, no-store"
        }
    });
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

//# sourceMappingURL=%5Broot-of-the-server%5D__05k9nbl4p52qo._.js.map