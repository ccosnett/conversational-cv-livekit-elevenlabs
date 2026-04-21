import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local", quiet: true });
dotenv.config({ quiet: true });

const DEFAULT_NAME = "Conor Cosnett Instant Voice Clone";
const DEFAULT_SAMPLES_DIR = "voice-samples";
const SUPPORTED_EXTENSIONS = new Set([
  ".aac",
  ".flac",
  ".m4a",
  ".mp3",
  ".mp4",
  ".mpeg",
  ".oga",
  ".ogg",
  ".wav",
  ".webm",
]);

async function main() {
  const options = parseArgs(process.argv.slice(2));

  if (options.help) {
    printHelp();
    return;
  }

  const samplePaths = await resolveSamplePaths(
    options.samplePaths,
    options.samplesDir,
  );

  if (samplePaths.length === 0) {
    throw new Error(
      `No sample audio files found. Add recordings to ${options.samplesDir}/ or pass file paths directly.`,
    );
  }

  const apiKey =
    process.env.ELEVEN_API_KEY?.trim() ||
    process.env.ELEVENLABS_API_KEY?.trim() ||
    "";

  if (!apiKey) {
    throw new Error(
      "Missing ELEVEN_API_KEY. Add it to .env.local before creating the clone.",
    );
  }

  const formData = new FormData();
  formData.append("name", options.name);

  if (options.description) {
    formData.append("description", options.description);
  }

  if (options.removeBackgroundNoise) {
    formData.append("remove_background_noise", "true");
  }

  for (const samplePath of samplePaths) {
    const buffer = await readFile(samplePath);
    const blob = new Blob([buffer], {
      type: guessMimeType(samplePath),
    });

    formData.append("files[]", blob, path.basename(samplePath));
  }

  const response = await fetch("https://api.elevenlabs.io/v1/voices/add", {
    method: "POST",
    headers: {
      "xi-api-key": apiKey,
    },
    body: formData,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const detail =
      payload && typeof payload === "object"
        ? JSON.stringify(payload)
        : response.statusText;

    throw new Error(
      `ElevenLabs voice clone request failed (${response.status}): ${detail}`,
    );
  }

  const voiceId =
    payload &&
    typeof payload === "object" &&
    "voice_id" in payload &&
    typeof payload.voice_id === "string"
      ? payload.voice_id
      : "";

  if (!voiceId) {
    throw new Error("ElevenLabs response did not include a voice_id.");
  }

  if (options.saveEnv) {
    await upsertEnvValue(".env.local", "ELEVEN_VOICE_ID", voiceId);
  }

  console.log("Created ElevenLabs instant voice clone.");
  console.log(`voice_id=${voiceId}`);
  console.log(
    `requires_verification=${Boolean(payload?.requires_verification)}`,
  );
  console.log(`samples_used=${samplePaths.length}`);

  if (options.saveEnv) {
    console.log("Saved ELEVEN_VOICE_ID to .env.local.");
  } else {
    console.log("Add this to .env.local:");
    console.log(`ELEVEN_VOICE_ID=${voiceId}`);
  }
}

function parseArgs(argv) {
  const options = {
    description: "",
    help: false,
    name: DEFAULT_NAME,
    removeBackgroundNoise: false,
    samplePaths: [],
    samplesDir: DEFAULT_SAMPLES_DIR,
    saveEnv: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === "--help" || arg === "-h") {
      options.help = true;
      continue;
    }

    if (arg === "--name") {
      options.name = readValue(argv, ++index, "--name");
      continue;
    }

    if (arg === "--description") {
      options.description = readValue(argv, ++index, "--description");
      continue;
    }

    if (arg === "--samples-dir") {
      options.samplesDir = readValue(argv, ++index, "--samples-dir");
      continue;
    }

    if (arg === "--remove-background-noise") {
      options.removeBackgroundNoise = true;
      continue;
    }

    if (arg === "--save-env") {
      options.saveEnv = true;
      continue;
    }

    if (arg.startsWith("--")) {
      throw new Error(`Unknown option: ${arg}`);
    }

    options.samplePaths.push(arg);
  }

  return options;
}

function readValue(argv, index, flagName) {
  const value = argv[index];

  if (!value || value.startsWith("--")) {
    throw new Error(`Missing value for ${flagName}`);
  }

  return value;
}

async function resolveSamplePaths(explicitPaths, samplesDir) {
  const candidates =
    explicitPaths.length > 0
      ? explicitPaths
      : await listSampleFilesFromDir(samplesDir);

  return candidates
    .map((candidate) => path.resolve(candidate))
    .filter((candidate) =>
      SUPPORTED_EXTENSIONS.has(path.extname(candidate).toLowerCase()),
    );
}

async function listSampleFilesFromDir(samplesDir) {
  const absoluteDir = path.resolve(samplesDir);
  const entries = await readdir(absoluteDir, { withFileTypes: true }).catch(
    () => [],
  );

  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => path.join(absoluteDir, entry.name))
    .sort();
}

function guessMimeType(filePath) {
  switch (path.extname(filePath).toLowerCase()) {
    case ".aac":
      return "audio/aac";
    case ".flac":
      return "audio/flac";
    case ".m4a":
      return "audio/mp4";
    case ".mp3":
      return "audio/mpeg";
    case ".mp4":
      return "audio/mp4";
    case ".oga":
    case ".ogg":
      return "audio/ogg";
    case ".wav":
      return "audio/wav";
    case ".webm":
      return "audio/webm";
    default:
      return "application/octet-stream";
  }
}

async function upsertEnvValue(filePath, key, value) {
  const absolutePath = path.resolve(filePath);
  const current = await readFile(absolutePath, "utf8").catch(() => "");
  const line = `${key}=${value}`;
  const pattern = new RegExp(`^${escapeRegExp(key)}=.*$`, "m");

  const next = pattern.test(current)
    ? current.replace(pattern, line)
    : `${current}${current && !current.endsWith("\n") ? "\n" : ""}${line}\n`;

  await writeFile(absolutePath, next, "utf8");
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function printHelp() {
  console.log(`Create an ElevenLabs instant voice clone from local recordings.

Usage:
  npm run eleven:clone -- [options] [audio-file ...]

Options:
  --name <value>                  Voice name in ElevenLabs.
  --description <value>           Optional internal description.
  --samples-dir <path>            Directory to scan when no file paths passed.
  --remove-background-noise       Ask ElevenLabs to isolate noisy samples.
  --save-env                      Write ELEVEN_VOICE_ID into .env.local.
  --help                          Show this help.

Defaults:
  name        ${DEFAULT_NAME}
  samples dir ${DEFAULT_SAMPLES_DIR}

Notes:
  - Set ELEVEN_API_KEY in .env.local first.
  - Drop a few clean single-speaker clips into ${DEFAULT_SAMPLES_DIR}/.
  - More clips usually help. Keep them dry, quiet, and natural.`);
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
