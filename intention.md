# intention.md

## Purpose

Build a conversational version of Conor Cosnett's CV that people can explore by talking.

This should feel like a serious product:
- grounded
- clear
- memorable
- useful in hiring

The goal is not "make an AI clone."
The goal is "make it easy for a recruiter, founder, or engineer to understand Conor through conversation."

## Repo identity

This repo is the standalone voice-clone version of the conversational CV project.

It exists to answer one concrete question well:

Can we keep the existing grounded conversational CV experience, but upgrade the voice layer so the agent speaks in Conor's ElevenLabs-cloned voice?

That means:
- preserve the strong parts of the current demo
- experiment freely on voice infra
- avoid destabilizing the original repo

## Product thesis

A normal CV is efficient, but low-bandwidth.

A good conversation reveals more:
- how someone explains
- how they prioritize
- how concrete their experience is
- how they sound when talking about real work

This project turns that idea into a hiring artifact.

The best version should let someone ask:
- Who are you?
- What did you do at Compass?
- What did you do at Wolfram?
- What are you looking for next?
- What are your strongest technical skills?
- Why are you interested in conversational AI?

And get answers that feel:
- grounded in real experience
- concise by default
- natural for speech
- professional, not theatrical

## Primary goals

- Build a polished voice-first portfolio artifact.
- Make Conor more memorable than a static PDF CV.
- Demonstrate strong product and engineering taste.
- Show practical skill with LLMs, voice systems, grounding, and interaction design.
- Use Conor's own cloned voice without turning the project into a gimmick.

## Non-goals

Do not turn this into:
- a personality simulation
- a fake "digital twin"
- a research project on speech modeling
- an avatar product
- a cinematic demo with weak substance

Do not optimize for novelty at the expense of trust.

## Product principles

### 1. Grounded first

The agent must answer from curated source material.

If the corpus does not support a claim, it should say so.

### 2. Professional framing

This is a conversational CV, not a stunt.

The product should help someone evaluate Conor quickly and confidently.

### 3. Voice should add presence, not confusion

Using Conor's voice should make the experience feel more personal and memorable.

It should not create uncanny or over-produced energy.

### 4. Spoken answers should sound good aloud

Responses should be:
- clear
- concrete
- short unless asked for detail

What reads well in text often sounds bad in speech. Optimize for listening.

### 5. Honest uncertainty

If the agent does not know, it should say that plainly.

Trust matters more than coverage.

## Intended audience

Primary audience:
- startup founders
- hiring managers
- recruiters
- product teams hiring applied AI / product / backend engineers

Secondary audience:
- technical interviewers
- peers curious about voice interfaces and conversational products

## What the project should communicate about Conor

The experience should make it easy to understand that Conor is:
- a strong applied software engineer
- product-minded
- comfortable in ambiguous startup environments
- strong at APIs, backend systems, developer tooling, and LLM-powered products
- unusually good at explaining technical decisions clearly
- genuinely interested in conversational interfaces as a useful computing primitive

## Current starting point

The current implementation already has strong pieces:
- Next.js web app
- LiveKit session flow
- LiveKit agent worker
- local markdown corpus for grounding
- Gemini Live-based realtime conversation

That gives us a good product baseline.

The main open problem is the voice layer.

Right now the system uses model-native voice output.
To use an ElevenLabs voice clone, we may need a more modular speech pipeline.

## Strategy

Bias toward the smallest architecture change that works.

Priority order:
1. keep the product feel strong
2. keep grounding reliable
3. keep latency acceptable
4. keep the setup understandable
5. avoid unnecessary rewrites

If a direct swap is possible, prefer it.
If not, move to a modular STT + LLM + TTS pipeline deliberately.

## MVP for this repo

The minimum successful version should:
- let a user start a live conversation in the browser
- answer from the curated CV corpus
- speak back in Conor's ElevenLabs-cloned voice
- remain responsive enough to feel conversational
- fail gracefully when the system is uncertain or misconfigured

## Success criteria

This repo is successful if:
- the voice output uses a real cloned ElevenLabs voice
- the demo still feels like a coherent product
- answers remain grounded and trustworthy
- setup is documented clearly enough for a fresh Codex session to continue work fast
- Conor can share it publicly with confidence

## Risks

### 1. Strong voice, weak substance

If the voice is impressive but the answers are vague or hallucinated, the project fails.

### 2. Latency regression

If custom voice output makes the interaction feel sluggish, the demo may get worse overall.

### 3. Framing drift

If the project is presented as self-cloning or novelty tech, it will undermine the hiring use case.

### 4. Overbuilding

If too much infrastructure is rewritten at once, progress slows and polish suffers.

## Working principles

- Prefer practical over clever.
- Prefer trust over coverage.
- Prefer product feel over technical spectacle.
- Prefer a simple architecture that works over a maximal architecture that might.
- Prefer docs and repeatability over one-off hacks.

## Companion docs

- `intention11labs.md`: focused implementation brief for the ElevenLabs voice-clone path
- `spec.md`: architecture walkthrough
- `content/*.md`: grounded source material

## Final note

The best outcome is not "an AI version of Conor."

The best outcome is a polished conversational artifact that helps the right person quickly understand who Conor is, what he has built, and why he would be valuable to work with.
