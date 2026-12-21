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
- **Practice mode:** pick a subject, topic and number of questions. See the correct answer and explanation straight away.
- **Results:** score, JAMB-style estimate out of 400, per-subject bars, weak topics, and a review of every question (filter by wrong, not answered, flagged). "Practise missed" starts a new practice from the questions you got wrong.
- **Reliability:** every answer and the exam end time are saved on the device. A power cut, reload or closed browser does not lose progress or give extra time.
- **Offline:** installable (PWA). "Save for offline use" stores all questions on the device.
- **Keyboard shortcuts** for computer labs: A to D (or 1 to 4) to answer, arrow keys to move, F to flag.
- **Light and dark mode**, large tap targets, no web fonts to download.

## Adding questions

Each subject is one file in `public/data/<subject>.json`:

```json
{
  "subject": "Mathematics",
  "exam": "JAMB-style",
  "year": 2019,
  "passages": [{ "id": "eng-p1", "text": "..." }],
  "questions": [
    {
      "id": "mat-001",
      "number": 1,
      "topic": "Algebra",
      "question": "Solve for x: 3x − 7 = 11",
      "options": { "A": "4", "B": "5", "C": "6", "D": "7" },
      "answer": "C",
      "explanation": "Add 7 to both sides ...",
      "passage_id": null,
      "status": "reviewed"
    }
  ]
}
```

`npm run dev` and `npm run build` first run `scripts/build-index.mjs`. It checks every question (4 options, valid answer, unique id, passage exists) and rebuilds `public/data/index.json`. If anything is wrong it stops and tells you which question.

To add a new subject: add the JSON file, then add its name and icon to `lib/subjects.ts`.

**The questions included are a few original samples for testing only.** Replace them with your own reviewed question bank. Only use past questions you have permission to use.

## Changing the name and rules

- App name, tagline, time per question, questions per subject: `lib/config.ts`
- Colours: `tailwind.config.ts`

## Deploying

Vercel works with no extra setup. After each deploy that changes the app, bump `VERSION` in `public/sw.js` so students get the update.

## Next steps

- AI tutor (server route, key kept on the server; the button slot is already in the screens)
- Math symbols with KaTeX
- Student and centre accounts (Supabase), bulk student upload, scheduled mocks
- Admin page for importing and reviewing questions
