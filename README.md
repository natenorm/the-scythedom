# Is This Right? — Moral Dilemma App

A small Next.js app that presents thoughtful moral dilemmas. Users take a stance
(**agree / disagree**, with optional reasoning) and receive an AI-generated
counterargument for the other side — demonstrating that moral questions rarely
have a single right answer.

- **Framework:** Next.js (App Router) + TypeScript + Tailwind CSS
- **AI:** OpenAI (streamed counterarguments)
- **Storage:** a plain `data/questions.json` file — no database
- **Authoring:** a local-only UI at `/author` that writes to that JSON file

## Getting started

```bash
npm install
cp .env.local.example .env.local   # then add your OPENAI_API_KEY
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Authoring questions

The dilemmas live in [`data/questions.json`](data/questions.json). Each entry:

```json
{
  "id": "runaway-trolley",
  "title": "The Runaway Trolley",
  "scenario": "A runaway trolley is hurtling toward five people...",
  "prompt": "Is it right to pull the lever?",
  "guidance": "Optional notes that steer the AI counterargument."
}
```

You can edit that file directly, or use the **authoring UI**:

1. Run `npm run dev` and visit [`/author`](http://localhost:3000/author).
2. Add, edit, or delete dilemmas. Changes are written straight to
   `data/questions.json`.
3. Commit and push to deploy:

   ```bash
   git commit -am "update dilemmas" && git push
   ```

> The `/author` page and its API only work in local development. In production
> (Vercel) the filesystem is read-only, so questions are baked in at build time
> and updated via git pushes — keeping things database-free.

## Deploying to Vercel

1. Push this repo to GitHub.
2. In the Vercel project, connect the Git repository (Vercel auto-detects
   Next.js — no extra config needed).
3. Add the environment variable **`OPENAI_API_KEY`** under
   **Settings → Environment Variables** (Production + Preview). Optionally set
   `OPENAI_MODEL` to change the model.
4. Every push to your main branch redeploys with the latest `questions.json`.

## Project structure

```
app/
  page.tsx                     Landing page + dilemma grid
  dilemma/[id]/page.tsx        A single dilemma (server)
  dilemma/[id]/DilemmaInteraction.tsx   Stance + streamed counterargument (client)
  author/page.tsx              Dev-only authoring page (server gate)
  author/AuthorEditor.tsx      Authoring UI (client)
  api/counter/route.ts         OpenAI streaming counterargument
  api/questions/route.ts       Dev-only read/write of questions.json
lib/questions.ts               Typed loader + file writer
data/questions.json            The dilemmas
```
