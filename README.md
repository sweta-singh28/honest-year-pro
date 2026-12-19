# Orbit

A GenAI year-in-review analyst built for PromptWars Raipur. It turns a person's or team's journals, calendars, expenses and project logs into insights you can check, a plan you can keep, and a story you can safely share.

**[Open the app](https://orbit-year.swetasinghgs28.workers.dev)** | [Watch the demo](https://orbit-year.swetasinghgs28.workers.dev/demo.mp4)

## How it covers the brief

| The brief asks for | Where it happens |
|---|---|
| Make sense of whatever the user brings | **Home**: journals, calendars, CSV, Word, Excel, PDFs and photos, or pasted text. |
| Patterns, turning points and blind spots | **Insights**: Gemini reads every type of record together. **Overview** is a dashboard of the year: totals, a monthly chart, the mix of records, and every number by month. Picking a month shows which insights rest on it. |
| Every insight tied to specific evidence | Each insight shows the original text of its entries, and when in the year they happened. |
| A plain admission when evidence is thin | Strong, moderate or thin ratings, a list of what the data can't show, and a count of the months with enough data. |
| Ask anything about the year | The **chat** on the right of every page: short cited answers with follow-up questions. |
| Challenge or reshape the conclusions | **I disagree**: Gemini rechecks the evidence, then keeps, revises or withdraws the insight. You can also drop or restore one yourself. |
| A realistic plan for the year ahead | **Plan**: goals sized to your spare hours. Anything that doesn't fit is parked. Edit, remove or tick goals, see at once if a quarter no longer fits, and add the plan to your calendar. |
| A shareable story without private details | **Story**: written only from entries you left shareable. Share it as a public link that you can turn off. |

## Try it in two minutes

1. Add your own files on **Home**, or the test files in [`tests/sample-year`](tests/sample-year) (a fictional person's 2026). No account is needed.
2. Open **Entries** and, under **Words to keep out of your story**, type `Rohan, therapy, salary`.
3. Open **Insights** and choose **Find insights**. Open one to read it, then its proof.
4. Choose **I disagree** on one insight and explain why.
5. Open the chat on the right and try "What drained me most?"
6. Build a **Plan**, change a goal, then write your **Story**.
7. **Sign in** or create an account to save the year and share the story as a link.

## Run it

You need Node.js 22.19 or later and a Gemini API key from [Google AI Studio](https://aistudio.google.com/).

```bash
npm install
cp .env.example .env.local   # then add your GEMINI_API_KEY
npm run dev
```

Open http://localhost:3000.

### Accounts (optional)

Accounts are kept in a [Cloudflare D1](https://developers.cloudflare.com/d1/) database. Without one, for example with `npm run dev`, the app runs in guest mode and hides everything about accounts.

| Command | What it does |
|---|---|
| `npm test` | Runs the unit tests. No API key needed. |
| `npm run lint` and `npm run typecheck` | Check the code. |
| `npm run build` | Makes the production build. |

### Deploy to Cloudflare

```bash
npx wrangler login
npx wrangler d1 create orbit-year           # put the id it prints in wrangler.jsonc
npx wrangler d1 migrations apply DB --remote
npm run deploy
npx wrangler secret put GEMINI_API_KEY
```

## How it works

```
Browser                                    Server                        Gemini
files -> entries with IDs -> privacy  ->   validate -> prompt       ->   structured JSON
insights, answers, plan, story        <-   check citations, rate    <-

signed in: the year, without          ->   check shape and owner    ->   Cloudflare D1
hidden entries
```

| Folder | Responsibility |
|---|---|
| `src/lib` | Plain logic shared by browser and server: parsing, monthly totals, evidence ratings, privacy rules |
| `src/server` | Gemini client, prompts, schemas, request checks, the five analyst tasks, the PDF and photo reader, accounts and saving |
| `src/app/api` | One thin route per task |
| `src/state` | The year in the browser tab, autosave and the visitor's account |
| `migrations` | The database tables |
| `src/components` | One view per page, its parts (`home-*`, `entry-*`, `insight-*`, `ask-*`, `plan-*`), the frame, and shared pieces. `kinds.ts` gives each kind of record one colour and icon everywhere |

### Decisions worth knowing

- **Code checks the AI.** Citations to entries that don't exist are removed, and an insight left with none is dropped. The evidence rating is the weaker of Gemini's confidence and a rule based on how many entries, of how many types, support it.
- **Code does the sums.** Monthly totals are calculated before the prompt is written, so Gemini explains numbers and never adds them up.
- **Privacy doesn't depend on the prompt.** Private entries are never sent to the story writer, and the server rejects a story request that contains one. The story writer also never sees the wording of your insights, because that could hint at private entries. If your privacy choices change, the old story is hidden until you write it again.
- **Files stay in the browser where they can.** Text, calendar, CSV, Word and Excel files are read there. PDFs and photos need Gemini, so they are sent as soon as they are added, and the page says so next to the upload box. Gemini may only copy what is visible, and code checks every date it returns.
- **Hidden means hidden.** Entries hidden from the AI are never saved either, and the server refuses a year that contains one.
- **A share link can't leak.** The public page is made from the saved story, never from what the browser sends, and private words are checked again first. The link turns off by itself when entries or privacy choices change.
- **Nothing is replaced silently.** If your account and this tab hold different years, the app asks which one to keep before it saves.
- **One failure stays small.** Each step makes its own request. If the main model is busy, it is tried once more, then a second model takes over, and earlier results stay on screen.

### Security

- The Gemini key stays on the server.
- Every read and write of a saved year uses the id from the session, never one sent by the browser. Public stories can only be opened by their exact link, never listed.
- Passwords are stored as salted PBKDF2 hashes. The database holds only a hash of each session, so a copy of it can't be used to sign in.
- Sessions are kept in cookies that page scripts can't read.
- Every request is checked for origin, size, rate and shape before it reaches Gemini or the database.
- Uploaded text is treated as data in prompts and shown as plain text, never as HTML.
- Server logs record the type of failure, never the user's entries.

## Limits

- As a guest, your year is kept in the browser tab and disappears when you close it.
- An account holds one saved year. If it is open on two devices at once, the last change wins.
- Passwords can't be reset yet.
- Entries you don't hide are sent to Google's Gemini API. Check its data terms for your plan before using sensitive data.
- The rate limit is held in memory, so each server instance counts separately.
- Repeating calendar events are counted once. Dates such as 04/03/2026 are read day first.
- PDFs can be up to 3 MB and other files up to 2 MB. Photos are shrunk before they are sent. At most 100 entries are read from one PDF or photo.
- Older `.doc` and `.xls` files aren't supported.
