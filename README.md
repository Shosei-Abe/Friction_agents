# Friction

**Voice-enabled conversational AI shopping assistant for deliberate purchasing decisions**, built with the **ElevenLabs Voice API** and **GPT-4**.

🏆 **1st Place — Budapest Local Event, ElevenLabs Worldwide Hackathon 2026**

▶️ Presentation: https://www.youtube.com/watch?v=X-1nLby-jS4

Friction adds healthy friction before a purchase: instead of checking out on impulse, you talk the purchase through with an assistant that asks about need vs. want, timing, budget impact, and alternatives, then recommends buying deliberately, waiting 24 hours, or skipping.

## What it does

- **Conversational coach (voice + text)** — `DeliberateAssistant` on the landing page. Speak or type what you're about to buy; replies are read aloud.
  - With `NEXT_PUBLIC_ELEVENLABS_AGENT_ID` set, the ElevenLabs ConvAI widget provides the voice agent.
  - Without it, the browser Web Speech API provides voice in/out as a no-key fallback.
  - Replies come from `POST /api/chat`: a GPT-4 family model (`OPENAI_MODEL`, default `gpt-4o`) when `OPENAI_API_KEY` is set, otherwise a clearly labelled deterministic offline deliberation flow. The app builds and runs with **no env vars at all**.
- **Chrome extension** (`extension/`) — detects credit-card fields / product pages on shopping sites and shows a "Wait — is this purchase intentional?" nudge, optionally enriched with price analysis.
- **Price analysis** — `POST /api/analysis/price` (Perplexity) returns BUY / WAIT / DONT_BUY with reasoning and an estimated fair price. Returns `503 {configured:false}` when `PERPLEXITY_API_KEY` is unset.
- **Dashboard** — subscriptions, transactions, settings, onboarding. Demo data is mock/seeded (`src/lib/mock-data.ts`) unless bank data is connected.
- **Optional integrations** — Clerk auth, Plaid bank linking, Stripe subscription checkout, Pinecone + LangChain vector store. All are guarded: missing keys disable the feature instead of crashing the build.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · ElevenLabs ConvAI · OpenAI GPT-4 · Perplexity · LangChain + Pinecone · Clerk · Plaid · Stripe · Chrome extension (Manifest V3)

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000 — works with no env vars
npm run build      # production build, also with no env vars
```

To enable the full experience, copy `env.example` to `.env.local` and fill in the keys you have:

| Variable | Enables |
|---|---|
| `NEXT_PUBLIC_ELEVENLABS_AGENT_ID` | ElevenLabs voice agent widget |
| `OPENAI_API_KEY` (+ optional `OPENAI_MODEL`) | GPT-4 deliberation coach (`/api/chat`) |
| `PERPLEXITY_API_KEY` | Price analysis (`/api/analysis/price`) |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Auth (Clerk) |
| `PLAID_CLIENT_ID`, `PLAID_SECRET`, `PLAID_ENV` | Bank linking |
| `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Subscription checkout |
| `PINECONE_API_KEY`, `PINECONE_INDEX` | Vector store (LangChain) |

### Chrome extension

Load `extension/` as an unpacked extension (`chrome://extensions` → Developer mode → Load unpacked). It talks to the app at `http://localhost:3000` by default.

## Notes / honest limitations

- Dashboard figures are demo/mock data until a real bank connection and database are wired up; no savings statistics are claimed.
- The offline coach is a scripted deliberation flow, not an AI model — it says so in its replies.
- `data.json` is local demo persistence for transactions/settings.
