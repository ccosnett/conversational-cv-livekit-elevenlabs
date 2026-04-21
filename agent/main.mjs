import {
  ServerOptions,
  cli,
  defineAgent,
  voice,
} from "@livekit/agents";
import * as google from "@livekit/agents-plugin-google";
import * as elevenlabs from "@livekit/agents-plugin-elevenlabs";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import { ConversationalCvAgent } from "./assistant.mjs";

dotenv.config({ path: ".env.local" });

const AGENT_NAME =
  process.env.LIVEKIT_AGENT_NAME ?? "conversational-cv-livekit";
const GEMINI_TEXT_MODEL =
  process.env.GEMINI_TEXT_MODEL ?? "gemini-2.5-flash";
const LIVEKIT_STT_MODEL =
  process.env.LIVEKIT_STT_MODEL ?? "deepgram/flux-general:en";
const ELEVEN_API_KEY = process.env.ELEVEN_API_KEY?.trim() ?? "";
const ELEVEN_VOICE_ID = process.env.ELEVEN_VOICE_ID?.trim() ?? "";
const ELEVEN_TTS_MODEL =
  process.env.ELEVEN_TTS_MODEL ?? "eleven_turbo_v2_5";

function assertRequiredEnv(name, value) {
  if (!value) {
    throw new Error(`${name} is not defined`);
  }
}

export default defineAgent({
  entry: async (ctx) => {
    assertRequiredEnv("GOOGLE_API_KEY", process.env.GOOGLE_API_KEY?.trim());
    assertRequiredEnv("ELEVEN_API_KEY", ELEVEN_API_KEY);
    assertRequiredEnv("ELEVEN_VOICE_ID", ELEVEN_VOICE_ID);

    const session = new voice.AgentSession({
      stt: LIVEKIT_STT_MODEL,
      llm: new google.LLM({
        model: GEMINI_TEXT_MODEL,
      }),
      tts: new elevenlabs.TTS({
        apiKey: ELEVEN_API_KEY,
        voiceId: ELEVEN_VOICE_ID,
        model: ELEVEN_TTS_MODEL,
      }),
      turnHandling: {
        turnDetection: "stt",
      },
    });

    await session.start({
      agent: new ConversationalCvAgent(),
      room: ctx.room,
    });

    await ctx.connect();

    await session.generateReply({
      instructions:
        "Greet the visitor, explain that you are Conor's conversational CV, and invite questions about work experience, projects, strengths, or role preferences.",
    });
  },
});

cli.runApp(
  new ServerOptions({
    agent: fileURLToPath(import.meta.url),
    agentName: AGENT_NAME,
  }),
);
