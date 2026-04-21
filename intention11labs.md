# intention11labs.md

## Purpose

Build a variant of the conversational CV that uses an ElevenLabs-cloned version of Conor's voice for speech output.

Keep the same core product goal:
- practical hiring artifact
- grounded conversational CV
- professional framing

Change only the voice layer:
- preserve the existing UX where possible
- swap generic synthesized voice for Conor's cloned voice
- keep quality high enough that the result feels intentional, not gimmicky

## Why a separate repo

This repo is a standalone conversational CV project focused on using an ElevenLabs-cloned version of Conor's voice.

Goals:
- protect the current working version
- allow fast iteration on voice infra
- make it easy for a new Codex session to work independently

## Product framing

Preferred framing:
- interactive conversational CV
- voice-based portfolio
- conversational candidate profile

Do not over-index on:
- "AI clone"
- "digital twin"
- novelty-first language

The voice resemblance should improve presence and memorability, but the value is still:
- grounded answers
- clear explanation of Conor's background
- a polished, useful hiring demo

## Current starting point

The inherited repo currently uses:
- LiveKit agents
- Gemini Live realtime audio
- local markdown corpus grounding
- a Next.js web UI

Important constraint:
- the current agent uses Gemini native audio voice output
- ElevenLabs voice cloning will likely require changing the speech output path rather than just flipping one env var

## Primary goal

Get the voice agent speaking in Conor's ElevenLabs-cloned voice while preserving:
- conversational quality
- grounded answers from corpus files
- low-friction local dev

## Success criteria

This repo is successful if:
- ElevenLabs voice clone is created and usable
- the app can speak with that voice in the browser flow
- the result still feels responsive enough for a real conversation
- the grounded CV behavior remains intact
- setup is documented clearly enough for a fresh session to continue work fast

## Non-goals

For this repo, do not get distracted by:
- perfect voice realism
- avatar work
- video generation
- personality simulation
- major product redesign unless needed by the audio architecture

## Implementation priorities

### 1. Verify ElevenLabs account + voice clone

Need:
- ElevenLabs account access
- API key
- cloned voice ID
- sample recordings good enough for a reliable voice clone

### 2. Pick the least-complex working architecture

Prefer the simplest architecture that lets us keep the current product feel.

Likely options:
- LiveKit agent with separate LLM + STT + ElevenLabs TTS pipeline
- hybrid approach where Gemini handles text/reasoning and ElevenLabs handles output speech

Avoid unnecessary rewrites until the audio path is confirmed.

### 3. Keep the agent grounded

The voice should improve presentation, not reduce trust.

Must preserve:
- corpus-backed answers
- honest uncertainty
- concise, spoken-style responses

### 4. Document exact setup

Need a clean checklist for:
- creating the voice clone
- storing env vars
- wiring the voice ID into the app
- running locally
- testing quality

## UX principles

- professional over theatrical
- fast over over-engineered
- natural spoken responses
- honest when uncertain
- memorable because it is useful, not because it is weird

## Open questions

- Should we keep Gemini Live for realtime reasoning and only replace voice output?
- Should we move to a more modular STT + LLM + TTS stack if Gemini native audio blocks custom voice output?
- What latency is acceptable before the demo feels worse than the current version?
- Do we want one "best" cloned voice or a fallback non-cloned voice for reliability?

## First tasks for a new Codex session

1. Inspect current agent architecture in `agent/main.mjs`, `agent/assistant.mjs`, and the web UI flow.
2. Confirm the current LiveKit + Gemini native audio setup and identify where custom TTS can replace native voice output.
3. Verify current official docs for:
   - LiveKit Agents JS voice pipelines
   - ElevenLabs TTS / voice clone integration
4. Propose the smallest viable code change to support ElevenLabs-cloned speech.
5. Add the required env vars and setup docs.
6. End-to-end test locally.

## Practical note

If architecture tradeoffs appear, bias toward:
- simpler mental model
- easier local setup
- reliable demo behavior

This project should still feel like a polished hiring artifact first, voice experiment second.
