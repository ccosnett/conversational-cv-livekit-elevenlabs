# Conversational CV LiveKit

An interactive voice-based CV for exploring Conor Cosnett's background,
projects, technical strengths, and role preferences through conversation.

## What this repo does

This repo now has two pieces:

- a small Next.js web app for the call UI and transcript
- a LiveKit voice agent using Gemini for reasoning and ElevenLabs for speech

The voice agent is grounded from local content files in `content/` and uses
tool calls to search that corpus during the conversation.

## Corpus files

The fastest way to improve the demo is to edit these files:

- `content/profile.md`
- `content/experience.md`
- `content/faq.md`

Those files are the grounded source material used by the LiveKit agent's
instructions and search tools.

## Create the ElevenLabs instant clone

This repo includes a small local helper for minting Conor's ElevenLabs voice
clone and wiring the resulting `voice_id` into local env.

1. Add your ElevenLabs API key to `.env.local`:

   ```bash
   ELEVEN_API_KEY=...
   ```

2. Put a few clean recordings into `voice-samples/`.

   Good sample rules:
   - one speaker only
   - quiet room
   - natural speaking pace
   - roughly 30 to 90 seconds total for a fast first pass

3. Create the instant clone:

   ```bash
   npm run eleven:clone -- --name "Conor Cosnett" --save-env
   ```

   You can also pass files directly:

   ```bash
   npm run eleven:clone -- --name "Conor Cosnett" ~/Desktop/sample-1.m4a ~/Desktop/sample-2.wav
   ```

4. The script prints the new `voice_id`. With `--save-env`, it also writes:

   ```bash
   ELEVEN_VOICE_ID=...
   ```

Notes:
- sample files in `voice-samples/` are git-ignored on purpose
- the current runtime uses Gemini for reasoning, LiveKit Inference for STT,
  and ElevenLabs for spoken output
- official docs used for this flow:
  [ElevenLabs Instant Voice Cloning](https://elevenlabs.io/docs/eleven-api/guides/how-to/voices/instant-voice-cloning)
  and [LiveKit ElevenLabs TTS](https://docs.livekit.io/agents/models/tts/elevenlabs/)

## Local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` from `.env.example` and set:

   - `LIVEKIT_API_KEY`
   - `LIVEKIT_API_SECRET`
   - `LIVEKIT_URL`
   - `GOOGLE_API_KEY`
   - `ELEVEN_API_KEY`
   - `ELEVEN_VOICE_ID`
   - `GEMINI_TEXT_MODEL` (optional override)
   - `LIVEKIT_STT_MODEL` (optional override)
   - `ELEVEN_TTS_MODEL` (optional override)
   - `NEXT_PUBLIC_CONOR_PHONE_NUMBER` (optional real-world call CTA)
   - `NEXT_PUBLIC_CONOR_PHONE_LABEL` (optional button copy)

3. Start the LiveKit agent worker:

   ```bash
   npm run agent:dev
   ```

4. In a second terminal, start the web app:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

## Deploying the agent

Install and authenticate the LiveKit CLI:

```bash
brew install livekit-cli
lk cloud auth
```

Then deploy from the repo root:

```bash
lk agent create
```

## Deployment

Deploy the Next.js app wherever you like and add the same environment variables.
Deploy the LiveKit agent separately with `lk agent create`.

## Product intention

The original project brief lives in [intention.md](./intention.md).
The ElevenLabs-specific follow-on brief lives in [intention11labs.md](./intention11labs.md).

For a deeper architecture walkthrough, see [spec.md](./spec.md).
