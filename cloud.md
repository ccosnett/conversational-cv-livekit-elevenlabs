# Conversational CV LiveKit Cloud Notes

This file covers the operational side of the project:
- env vars
- local run model
- cloud responsibilities
- deployment split
- failure modes

Pair this with [spec.md](/Users/johncosnett/PycharmProjects/conversational-cv-livekit/spec.md), which focuses on architecture and runtime behavior.

## 1. Environment variables

Runtime env lives in `.env.local`.

Important keys:
- `LIVEKIT_URL`
- `LIVEKIT_API_KEY`
- `LIVEKIT_API_SECRET`
- `GOOGLE_API_KEY`
- `ELEVEN_API_KEY`
- `ELEVEN_VOICE_ID`
- `LIVEKIT_AGENT_NAME`
- `NEXT_PUBLIC_LIVEKIT_AGENT_NAME`
- `GEMINI_TEXT_MODEL`
- `LIVEKIT_STT_MODEL`
- `ELEVEN_TTS_MODEL`

What each one does:
- `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`: authenticate token generation and worker registration with LiveKit
- `GOOGLE_API_KEY`: authenticates Gemini text generation
- `ELEVEN_API_KEY`: authenticates ElevenLabs TTS
- `ELEVEN_VOICE_ID`: chooses Conor's cloned voice in ElevenLabs
- `LIVEKIT_AGENT_NAME`: the worker name registered with LiveKit
- `NEXT_PUBLIC_LIVEKIT_AGENT_NAME`: the agent the browser asks LiveKit to join
- `GEMINI_TEXT_MODEL`: Gemini chat model for reasoning
- `LIVEKIT_STT_MODEL`: speech-to-text model on LiveKit Inference
- `ELEVEN_TTS_MODEL`: ElevenLabs TTS model

Current working defaults:
- `GEMINI_TEXT_MODEL=gemini-2.5-flash`
- `LIVEKIT_STT_MODEL=deepgram/flux-general:en`
- `ELEVEN_TTS_MODEL=eleven_turbo_v2_5`

## 2. Local run model

Locally the app is two processes, not one:
- `npm run dev`
- `npm run agent:dev`

Why:
- `npm run dev` runs Next.js for the web app and token endpoint
- `npm run agent:dev` runs the LiveKit worker that answers the call

If the site is up but the worker is not, the page can still mint tokens and
join rooms, but no useful voice agent will answer.

## 3. Who owns what in production

This system is split across five layers.

### 3.1 Next.js app

Owns:
- page rendering
- token minting
- browser UX
- transcript UI

Can be deployed to:
- Vercel
- another Node host
- basically any Next-compatible host

### 3.2 LiveKit Cloud

Owns:
- realtime rooms
- agent dispatch
- participant orchestration
- audio/session transport

### 3.3 Gemini

Owns:
- text reasoning
- tool-use planning inside the session

### 3.4 ElevenLabs

Owns:
- spoken output
- cloned voice identity

### 3.5 Your worker code

Owns:
- persona
- prompt
- tool definitions
- corpus lookup behavior

This split is useful because transport stays in LiveKit, STT stays in LiveKit
Inference, reasoning stays in Gemini, cloned speech stays in ElevenLabs, and
product logic stays in your repo.

## 4. Deployment model

The project is deployed as two separate units.

### 4.1 Web app deployment

Deploy the Next.js app wherever you like. It needs the same env values that the
token route depends on:
- `LIVEKIT_URL`
- `LIVEKIT_API_KEY`
- `LIVEKIT_API_SECRET`
- `NEXT_PUBLIC_LIVEKIT_AGENT_NAME`

It may also need other presentational env vars if the UI grows.

### 4.2 Agent deployment

Deploy the LiveKit agent separately with the LiveKit CLI:
- `lk cloud auth`
- `lk agent create`

The worker needs:
- LiveKit credentials
- Google API key
- ElevenLabs API key
- ElevenLabs voice ID
- agent name
- Gemini/STT/TTS model config

The key mental model:
- the web app is not the agent
- the agent is not the token service
- both are required for the full product

## 5. Security model

Security boundaries:
- browser never sees `LIVEKIT_API_SECRET`
- browser never sees `GOOGLE_API_KEY`
- browser never sees `ELEVEN_API_KEY`
- server mints short-lived participant tokens
- worker talks to Gemini and ElevenLabs using server-side env only

This is a reasonable MVP security model for a demo app.

## 6. Failure modes already encountered

These are the main real breakages we hit while wiring the project.

### 6.1 Wrong env or provider assumptions

This repo no longer uses Gemini native audio. If old local notes still point to
`GEMINI_LIVE_VOICE` or realtime-only Gemini model names, they will not control
spoken output anymore.

### 6.2 Invalid Google API key

If `.env.local` still contains the placeholder value, Gemini rejects the LLM
request immediately.

### 6.3 Missing ElevenLabs config

If `ELEVEN_API_KEY` or `ELEVEN_VOICE_ID` is missing, the worker now fails fast
instead of silently speaking in the wrong voice.

### 6.4 Wrong model overrides

If a custom override like `LIVEKIT_STT_MODEL` or `ELEVEN_TTS_MODEL` is invalid,
the session can fail during provider setup.

### 6.5 Missing worker process

If the page is running but `npm run agent:dev` is not, the browser can fetch
tokens but no useful agent joins.

### 6.6 Browser autoplay restrictions

If audio is blocked, the user must click `Enable audio`.

## 7. Debug checklist

If the app feels broken, check in this order:
1. does `http://localhost:3000` load?
2. does `POST /api/token` return `200`?
3. is the worker process running?
4. did the worker register with LiveKit?
5. is `GOOGLE_API_KEY` real?
6. are `ELEVEN_API_KEY` and `ELEVEN_VOICE_ID` set?
7. are the STT / Gemini / ElevenLabs model overrides valid?
8. did the browser join the LiveKit room?
9. did autoplay block audio?

## 8. Operational caveats

Worth knowing:
- each session uses a fresh random room
- there is no persistent cross-session memory
- corpus loading is cached in the worker process, so corpus edits are safest
  after restarting the worker
- the current voice path is modular: LiveKit Inference STT, Gemini LLM,
  ElevenLabs cloned TTS
