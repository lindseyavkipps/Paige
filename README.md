# Paige

A thoughtful reading companion. Paige is a warm, literary interviewer who talks with you before you start each book and again after you finish — and quietly builds a map of your reading year from those conversations.

## What it does

- **Two conversations per book.** Before you start, Paige asks what you're bringing to it. After you finish, she interviews you about what stayed with you.
- **A private journal.** Every conversation is saved. Themes, mood tags, and a one-line summary are extracted automatically from the post-read interview.
- **A year-end dashboard.** Pace vs goal, theme cloud, genre mix, mood patterns, and favourites.
- **No accounts. No server.** Everything lives in your browser's local storage, including your API key.

## How it works under the hood

Paige is a React + Vite single-page app. It calls Claude directly from the browser using your Anthropic API key (stored in `localStorage`, never sent anywhere except to `api.anthropic.com`). The interview prompts, Paige's voice, and the insight-extraction logic all live in `src/claude.js`.

## Deploying to Netlify (the easy path)

1. Create a new GitHub repo and push this folder to it.
2. Go to [app.netlify.com](https://app.netlify.com) and click **Add new site → Import an existing project**.
3. Connect the repo. Netlify will auto-detect the build settings from `netlify.toml` (`npm run build`, publish `dist`).
4. Click deploy. You'll get a URL like `https://paige-xyz.netlify.app` in about a minute.
5. Open the URL, go to Settings, and paste your Anthropic API key. Get one at [console.anthropic.com](https://console.anthropic.com/settings/keys).
6. Share the URL with anyone — each person brings their own API key, each person's data is in their own browser.

## Running locally

```bash
npm install
npm run dev
```

Open the URL it prints (usually `http://localhost:5173`).

## Backing up

The Settings page has a **Download backup** button. It exports your entire journal as a JSON file. You can restore from one on any device.

## Tweaking Paige's voice

Paige's personality lives in `src/claude.js` — specifically the `PAIGE_SYSTEM` constant and the prompt templates. Change them to warmth-dial her up or down, switch her to a seminar-tutor voice, or add new question directions.

## Privacy

- Your API key is stored only in your browser's `localStorage`. It is sent to `api.anthropic.com` when Paige needs to reply, and nowhere else.
- Your books, conversations, and settings are stored only in your browser's `localStorage`. Clearing your browser data will erase them — use the backup feature.
- There is no analytics. There is no server. There is no account.

## Model

Paige uses Claude Sonnet 4.6 (`claude-sonnet-4-6`). A full book cycle (pre + post + extraction) is typically a few cents.
