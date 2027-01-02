# ExamReady NG

Offline-first exam practice and mock CBT for Nigerian students. Built with Next.js, TypeScript, Tailwind and Zustand. Works on phones, tablets and computers.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Production (this is the version with offline support):

```bash
npm run build
npm start
```

The offline service worker only runs in the production build.

## What is in this first version

- **Mock exam:** English plus up to 3 subjects, timed like the real CBT (120 minutes for 180 questions, scaled down for smaller banks). Subject tabs, question palette, flag for review, submit confirmation, automatic submit when time is up.
- **Practice mode:** pick a subject grouped by faculty, choose a topic from a dropdown, and set the question count. See the correct answer and explanation straight away.
- **Results:** mock score out of 400 with its percentage, per-subject bars, weak topics, and a review of every question (filter by wrong, not answered, flagged). "Practise missed" starts a new practice from the questions you got wrong.
- **Subject analytics:** administrators can review question and topic coverage plus participation in recent attempts, without trial controls in the admin console.
- **Registration:** collect a Nigerian state or the Federal Capital Territory with each new account.
- **Reliability:** every answer and the exam end time are saved on the device. A power cut, reload or closed browser does not lose progress or give extra time.
- **Offline:** installable (PWA). Questions issued for a signed-in session remain available on that device if the connection drops.
- **Keyboard shortcuts** for computer labs: A to D (or 1 to 4) to answer, arrow keys to move, F to flag.
- **Light and dark mode**, large tap targets, no web fonts to download.

## Accounts, trials, and question management

The app uses Supabase Auth and Postgres for account registration, Google/Apple OAuth, attempt history, trial enforcement, and the admin-managed question bank. The full question bank is not served from `public/`; only questions issued to a signed-in student are returned by the authenticated API and retained for offline completion.

1. Create a Supabase project and apply the SQL migrations in `supabase/migrations/` in filename order.
2. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `ADMIN_EMAILS` (comma-separated administrator email addresses). Never expose the service-role key to the browser.
3. Configure the Supabase Auth redirect URL for your app at `/auth/callback`; enable Google and Apple providers in Supabase and enter each provider's credentials there.
4. Add reviewed questions through `/admin`. The app no longer bundles demo questions; the private seed packs are empty.

Administrators can also append a JSON question pack from the admin dashboard. Use the existing pack shape with a subject, optional pack-level year, and a `questions` array; each question needs a unique `id`, `number`, `topic`, `question`, four `options`, and `answer`. A question-level `year` overrides the pack year. Existing questions are never replaced during import; duplicate IDs are skipped. Imports are limited to 1,000 questions and 5 MB per file.

New accounts receive a seven-day trial. Starting a session reserves the requested questions atomically on the server, up to 20 across the trial. The trial page is a non-billing draft; no pricing or payment flow is configured.

Only the subject list and topic counts are public metadata. Private seed packs live in `data/question-bank/`; `npm run dev` and `npm run build` validate them and regenerate the public metadata index. No sample questions are bundled. Add reviewed questions through the administrator dashboard.

Run the focused checks with `npm test`, and production validation with `npm run build`.

## Changing the name and rules

- App name, tagline, time per question, questions per subject: `lib/config.ts`
- Colours: `tailwind.config.ts`

## Deploying

Deploy to a host that supports Next.js server routes (for example Vercel), and provide the Supabase environment variables in the hosting settings. Configure the production callback URL and both OAuth providers in Supabase. After each deploy that changes the app, bump `VERSION` in `public/sw.js` so students get the update.

## Next steps

- AI tutor (server route, key kept on the server; the button slot is already in the screens)
- Math symbols with KaTeX
- Bulk student upload and scheduled mocks
