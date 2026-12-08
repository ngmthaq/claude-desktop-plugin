#!/usr/bin/env node
// vms-voice: script.json -> audio/*.mp3 + timeline.json
//
// Usage:
//   node scripts/build-timeline.mjs <slug> [--engine auto|vieneu|edge] [--voice "Mai Anh"] [--rate +8%]
//                                          [--silent] [--force] [--only s03,s04] [--python PATH]
//
// Reads  public/videos/<slug>/script.json
// Writes public/videos/<slug>/audio/<sceneId>.mp3 (+ .vtt) and public/videos/<slug>/timeline.json
//
// TTS engines (both free, no API key):
//   vieneu — VieNeu-TTS, local Vietnamese model (https://github.com/pnnbao97/VieNeu-TTS), run through
//            scripts/vieneu_tts.py. Install once:  uv venv ~/.vieneu && uv pip install --python ~/.vieneu/bin/python vieneu
//   edge   — edge-tts CLI, Microsoft's online voices. Install once:  pipx install edge-tts
// auto (default): VieNeu for Vietnamese when it is installed, edge-tts for other languages or as fallback.
// --silent skips TTS and estimates durations from text length (for quick previews).

import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith("--"));
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : def;
};
const flag = (name) => args.includes(`--${name}`);
if (!slug) {
  console.error("Usage: node scripts/build-timeline.mjs <slug> [--engine auto|vieneu|edge] [--voice V] [--rate +8%] [--silent] [--force] [--only s01,s02] [--retries 8] [--python PATH]");
  process.exit(1);
}

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const dir = path.join(root, "public", "videos", slug);
const scriptPath = path.join(dir, "script.json");
if (!fs.existsSync(scriptPath)) {
  console.error(`Not found: ${scriptPath}`);
  process.exit(1);
}
const script = JSON.parse(fs.readFileSync(scriptPath, "utf8"));
const fps = script.fps ?? 30;
const voice = opt("voice", script.voice ?? null); // null = the engine's default voice
const rate = opt("rate", script.rate ?? "+0%");
const silent = flag("silent");
const force = flag("force");
const only = opt("only", "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const PAD_SEC = script.scenePadding ?? 0.35; // breathing room after each scene's narration
const CHARS_PER_SEC = 15; // rough Vietnamese speaking speed for --silent estimates
const RETRIES = Math.max(1, parseInt(opt("retries", "8"), 10) || 8); // edge-tts tries per scene
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

const audioDir = path.join(dir, "audio");
fs.mkdirSync(audioDir, { recursive: true });

// ---- engine selection -------------------------------------------------------------------------
const engineOpt = opt("engine", script.engine ?? "auto");
if (!["auto", "vieneu", "edge"].includes(engineOpt)) {
  console.error(`Unknown --engine ${engineOpt} (use auto, vieneu or edge)`);
  process.exit(1);
}
const EDGE_VOICE = /^[a-z]{2,3}-[A-Z]{2}-\w+Neural$/; // e.g. vi-VN-HoaiMyNeural, en-US-AvaNeural
// Old edge voice names in script.json map to a VieNeu voice of the same gender, and back.
const EDGE_TO_VIENEU = { "vi-VN-HoaiMyNeural": "Mai Anh", "vi-VN-NamMinhNeural": "Hải Đăng" };
const VIENEU_DEFAULT = "Mai Anh";
const EDGE_DEFAULT = "vi-VN-HoaiMyNeural";
const vieneuMode = script.vieneuMode ?? "v3turbo"; // or "v3nano" (smaller, faster, fewer voices)

const pythonCandidates = [opt("python", null), process.env.VIENEU_PYTHON, path.join(os.homedir(), ".vieneu", "bin", "python"), "python3", "python"].filter(Boolean);
const helper = path.join(root, "scripts", "vieneu_tts.py");
let vieneuPython; // undefined = not probed yet, null = not available
const findVieneu = () => {
  if (vieneuPython === undefined) {
    vieneuPython = pythonCandidates.find((py) => spawnSync(py, [helper, "--check"], { stdio: "ignore" }).status === 0) ?? null;
  }
  return vieneuPython;
};
const hasEdgeTts = () => spawnSync("edge-tts", ["--version"], { stdio: "ignore" }).status === 0;
const VIENEU_INSTALL = "uv venv ~/.vieneu && uv pip install --python ~/.vieneu/bin/python vieneu   (or any Python 3.10+ env: pip install vieneu)";

// Story videos: script.cast maps a speaker id to a voice/rate; a scene's "speaker" picks it.
const cast = script.cast ?? {};
for (const s of script.scenes) {
  if (s.speaker && !cast[s.speaker]) {
    console.error(`Scene ${s.id}: speaker "${s.speaker}" is not in script.cast (ids: ${Object.keys(cast).join(", ") || "none"})`);
    process.exit(1);
  }
}
const rateOf = (s) => s.rate ?? cast[s.speaker]?.rate ?? rate;

// Which engine and voice voices this scene.
const pick = (s) => {
  const v = s.voice ?? cast[s.speaker]?.voice ?? voice;
  const foreign = (v && EDGE_VOICE.test(v) && !v.startsWith("vi-VN-")) || (script.language && script.language !== "vi");
  let engine = engineOpt;
  if (engine === "auto") engine = !foreign && findVieneu() ? "vieneu" : "edge";
  if (engine === "vieneu") return { engine, voice: EDGE_TO_VIENEU[v] ?? (v && !EDGE_VOICE.test(v) ? v : VIENEU_DEFAULT) };
  const back = Object.entries(EDGE_TO_VIENEU).find(([, n]) => n === v)?.[0];
  return { engine, voice: v && EDGE_VOICE.test(v) ? v : back ?? EDGE_DEFAULT };
};

if (!silent) {
  const engines = new Set(script.scenes.filter((s) => (s.narration ?? "").trim()).map((s) => pick(s).engine));
  if (engines.has("vieneu") && !findVieneu()) {
    console.error(`VieNeu-TTS not found (tried: ${pythonCandidates.join(", ")}). Install with:\n  ${VIENEU_INSTALL}\nor use --python PATH / VIENEU_PYTHON, or --engine edge, or --silent for a preview without voice.`);
    process.exit(2);
  }
  if (engines.has("edge") && !hasEdgeTts()) {
    console.error("edge-tts not found. Install with:  pipx install edge-tts   (or: pip install --user edge-tts)" +
      (engineOpt === "auto" ? `\nFor Vietnamese, VieNeu-TTS is preferred:  ${VIENEU_INSTALL}` : "") +
      "\nOr re-run with --silent for a preview without voice.");
    process.exit(2);
  }
  if (engineOpt === "auto" && engines.has("edge") && !findVieneu() && !(script.language && script.language !== "vi")) {
    console.log(`Note: VieNeu-TTS is not installed, using edge-tts. For the local Vietnamese voices:  ${VIENEU_INSTALL}`);
  }
}

const probeDuration = (file) => {
  const out = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim();
  return parseFloat(out);
};

const toMs = (ts) => {
  const m = ts.trim().replace(",", ".").match(/(?:(\d+):)?(\d+):(\d+(?:\.\d+)?)/);
  if (!m) return 0;
  return ((+(m[1] ?? 0) * 60 + +m[2]) * 60 + +m[3]) * 1000;
};

const parseVtt = (file) => {
  if (!fs.existsSync(file)) return [];
  const cues = [];
  const blocks = fs.readFileSync(file, "utf8").replace(/\r/g, "").split(/\n\n+/);
  for (const b of blocks) {
    const lines = b.split("\n").filter(Boolean);
    const ti = lines.findIndex((l) => l.includes("-->"));
    if (ti < 0) continue;
    const [a, z] = lines[ti].split("-->");
    const text = lines.slice(ti + 1).join(" ").trim();
    if (text) cues.push({ text, startMs: toMs(a), endMs: toMs(z) });
  }
  return cues;
};

// Split text into short caption phrases (≤ maxWords), preferring punctuation breaks.
const phrases = (text, maxWords = 7) => {
  const out = [];
  for (const part of text.split(/(?<=[.,!?;:…])\s+/)) {
    const words = part.split(/\s+/).filter(Boolean);
    if (!words.length) continue;
    const n = Math.ceil(words.length / maxWords);
    const size = Math.ceil(words.length / n);
    for (let i = 0; i < words.length; i += size) out.push(words.slice(i, i + size).join(" "));
  }
  return out;
};

// Distribute phrases across [startMs, endMs] proportionally to character count.
const spread = (text, startMs, endMs) => {
  const ps = phrases(text);
  const total = ps.reduce((a, p) => a + p.replace(/\s/g, "").length, 0) || 1;
  let t = startMs;
  return ps.map((p) => {
    const d = ((endMs - startMs) * p.replace(/\s/g, "").length) / total;
    const c = { text: p, startMs: Math.round(t), endMs: Math.round(t + d) };
    t += d;
    return c;
  });
};

const usable = (f) => fs.existsSync(f) && fs.statSync(f).size > 0;
const wantedScene = (s) => only.length === 0 || only.includes(s.id);
const SENTENCE = /(?<=[.!?…])\s+/;

// ---- VieNeu pass: voice every scene that needs it in one Python run (the model loads once) ------
// Rate has no knob in VieNeu Turbo, so it is applied afterwards with ffmpeg's atempo.
const tempoOf = (r) => {
  const m = String(r).match(/^([+-]?\d+(?:\.\d+)?)%$/);
  return Math.min(2, Math.max(0.5, m ? 1 + parseFloat(m[1]) / 100 : 1));
};
const vttTime = (sec) => {
  const ms = Math.round(sec * 1000);
  const p = (n, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}.${p(ms % 1000, 3)}`;
};
if (!silent) {
  const jobs = [];
  for (const s of script.scenes) {
    const spoken = (s.tts ?? s.narration ?? "").trim();
    const mp3 = path.join(audioDir, `${s.id}.mp3`);
    const p = pick(s);
    if (!spoken || p.engine !== "vieneu" || !wantedScene(s) || (!force && usable(mp3))) continue;
    jobs.push({
      id: s.id,
      voice: p.voice,
      sentences: spoken.split(SENTENCE).filter(Boolean),
      wav: path.join(audioDir, `${s.id}.wav`),
      cues: path.join(audioDir, `${s.id}.cues.json`),
      tempo: tempoOf(rateOf(s)),
    });
  }
  if (jobs.length) {
    console.log(`VieNeu-TTS (${vieneuMode}, ${findVieneu()}): ${jobs.length} scene(s); the first run downloads the model from Hugging Face.`);
    const specPath = path.join(audioDir, ".vieneu-jobs.json");
    fs.writeFileSync(specPath, JSON.stringify({ mode: vieneuMode, gap: 0.25, jobs }));
    const r = spawnSync(findVieneu(), [helper, specPath], { stdio: "inherit" });
    fs.rmSync(specPath, { force: true });
    // Convert whatever finished (a crash halfway keeps the scenes already voiced).
    for (const j of jobs) {
      if (!usable(j.wav) || !fs.existsSync(j.cues)) continue;
      const mp3 = path.join(audioDir, `${j.id}.mp3`);
      const ff = spawnSync("ffmpeg", ["-y", "-v", "error", "-i", j.wav, ...(j.tempo !== 1 ? ["-filter:a", `atempo=${j.tempo}`] : []), "-codec:a", "libmp3lame", "-q:a", "2", mp3], { stdio: ["ignore", "ignore", "inherit"] });
      if (ff.status !== 0) {
        console.error(`ffmpeg could not convert ${j.wav} to mp3`);
        process.exit(3);
      }
      const cues = JSON.parse(fs.readFileSync(j.cues, "utf8"));
      const vtt = "WEBVTT\n\n" + cues.map((c) => `${vttTime(c.start / j.tempo)} --> ${vttTime(c.end / j.tempo)}\n${c.text}\n`).join("\n");
      fs.writeFileSync(path.join(audioDir, `${j.id}.vtt`), vtt);
      fs.rmSync(j.wav, { force: true });
      fs.rmSync(j.cues, { force: true });
    }
    if (r.status !== 0) {
      console.error(`\nVieNeu-TTS stopped (exit ${r.status}). Scenes already voiced are kept — fix the error above and re-run.`);
      process.exit(3);
    }
  }
}

const scenes = [];
for (const s of script.scenes) {
  const narration = (s.narration ?? "").trim();
  // Optional pronunciation override: what the TTS should *say* (captions still show `narration`).
  const spoken = (s.tts ?? narration).trim();
  const mp3 = path.join(audioDir, `${s.id}.mp3`);
  const vtt = path.join(audioDir, `${s.id}.vtt`);
  const wanted = wantedScene(s);
  const { engine, voice: sceneVoice } = pick(s);
  let audio = null;
  let seconds;
  let captions = [];

  if (!silent && narration) {
    if (engine === "edge" && wanted && (force || !usable(mp3))) {
      process.stdout.write(`TTS ${s.id} … `);
      // Microsoft's Vietnamese voices fail in short bursts (NoAudioReceived, empty file),
      // even for text that works a moment later. Retry with growing waits before giving up.
      let r;
      for (let attempt = 1; attempt <= RETRIES; attempt++) {
        r = spawnSync(
          "edge-tts",
          ["--voice", sceneVoice, `--rate=${rateOf(s)}`, "--text", spoken, "--write-media", mp3, "--write-subtitles", vtt],
          { stdio: ["ignore", "ignore", "pipe"] },
        );
        if (r.status === 0 && usable(mp3)) break;
        for (const f of [mp3, vtt]) fs.rmSync(f, { force: true });
        if (attempt < RETRIES) {
          const wait = Math.min(2 ** attempt, 30);
          process.stdout.write(`no audio, retry ${attempt}/${RETRIES - 1} in ${wait}s … `);
          sleep(wait * 1000);
        }
      }
      if (!usable(mp3)) {
        console.error(`\nedge-tts failed for ${s.id} after ${RETRIES} tries (needs internet access to Microsoft's TTS service; it also fails in short bursts — wait a minute and re-run, finished scenes are kept):\n${String(r.stderr).split("\n").slice(-3).join("\n")}`);
        process.exit(3);
      }
      console.log("ok");
    }
    if (usable(mp3)) {
      audio = `videos/${slug}/audio/${s.id}.mp3`;
      seconds = probeDuration(mp3);
      const cues = parseVtt(vtt);
      // VTT cue text is the *spoken* text. With a tts override, pair cues with the
      // displayed narration sentence-by-sentence when the counts match (keeps timing
      // accurate); otherwise spread the narration over the whole clip.
      const sentences = narration.split(SENTENCE).filter(Boolean);
      if (cues.length && !s.tts) captions = cues.flatMap((c) => spread(c.text, c.startMs, c.endMs));
      else if (cues.length && cues.length === sentences.length)
        captions = cues.flatMap((c, i) => spread(sentences[i], c.startMs, c.endMs));
      else captions = spread(narration, 0, seconds * 1000);
    }
  }
  if (seconds === undefined) {
    seconds = narration ? Math.max(2, narration.replace(/\s/g, "").length / CHARS_PER_SEC) : (s.seconds ?? 3);
    captions = narration ? spread(narration, 0, seconds * 1000) : [];
  }
  if (s.seconds && s.seconds > seconds) seconds = s.seconds; // minimum duration override
  const durationInFrames = Math.ceil((seconds + PAD_SEC) * fps);
  scenes.push({
    id: s.id,
    type: s.type,
    narration,
    visual: s.visual ?? {},
    audio,
    durationInFrames,
    captions: script.captions === false ? [] : captions,
    speaker: s.speaker ?? null,
  });
}

const timeline = {
  slug,
  title: script.title ?? slug,
  fps,
  theme: script.theme ?? undefined,
  music: script.music ?? null,
  cast: Object.keys(cast).length ? cast : undefined,
  storyStyle: script.storyStyle ?? undefined,
  style: script.style ?? undefined,
  captionStyle: script.captionStyle ?? undefined,
  fx: script.fx ?? undefined,
  cover: script.cover ?? undefined,
  scenes,
};
fs.writeFileSync(path.join(dir, "timeline.json"), JSON.stringify(timeline, null, 2));
const total = scenes.reduce((a, s) => a + s.durationInFrames, 0) / fps;
console.log(`timeline.json written: ${scenes.length} scenes, ${total.toFixed(1)}s${silent ? " (silent estimate)" : ""}`);
