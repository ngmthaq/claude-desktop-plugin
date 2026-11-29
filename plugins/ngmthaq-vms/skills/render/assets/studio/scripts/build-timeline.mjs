#!/usr/bin/env node
// vms-voice: script.json -> audio/*.mp3 + timeline.json
//
// Usage:
//   node scripts/build-timeline.mjs <slug> [--voice vi-VN-HoaiMyNeural] [--rate +8%]
//                                          [--silent] [--force] [--only s03,s04]
//
// Reads  public/videos/<slug>/script.json
// Writes public/videos/<slug>/audio/<sceneId>.mp3 (+ .vtt) and public/videos/<slug>/timeline.json
//
// TTS engine: edge-tts CLI (free, no API key). Install once:  pipx install edge-tts
// --silent skips TTS and estimates durations from text length (for quick previews).

import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith("--"));
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : def;
};
const flag = (name) => args.includes(`--${name}`);
if (!slug) {
  console.error("Usage: node scripts/build-timeline.mjs <slug> [--voice V] [--rate +8%] [--silent] [--force] [--only s01,s02] [--retries 8]");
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
const voice = opt("voice", script.voice ?? "vi-VN-HoaiMyNeural");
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

const hasEdgeTts = () => spawnSync("edge-tts", ["--version"], { stdio: "ignore" }).status === 0;
if (!silent && !hasEdgeTts()) {
  console.error("edge-tts not found. Install with:  pipx install edge-tts   (or: pip install --user edge-tts)\nOr re-run with --silent for a preview without voice.");
  process.exit(2);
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

const scenes = [];
for (const s of script.scenes) {
  const narration = (s.narration ?? "").trim();
  // Optional pronunciation override: what the TTS should *say* (captions still show `narration`).
  const spoken = (s.tts ?? narration).trim();
  const mp3 = path.join(audioDir, `${s.id}.mp3`);
  const vtt = path.join(audioDir, `${s.id}.vtt`);
  const wanted = only.length === 0 || only.includes(s.id);
  let audio = null;
  let seconds;
  let captions = [];
  const usable = (f) => fs.existsSync(f) && fs.statSync(f).size > 0;

  if (!silent && narration) {
    if (wanted && (force || !usable(mp3))) {
      process.stdout.write(`TTS ${s.id} … `);
      // Microsoft's Vietnamese voices fail in short bursts (NoAudioReceived, empty file),
      // even for text that works a moment later. Retry with growing waits before giving up.
      let r;
      for (let attempt = 1; attempt <= RETRIES; attempt++) {
        r = spawnSync(
          "edge-tts",
          ["--voice", s.voice ?? voice, `--rate=${s.rate ?? rate}`, "--text", spoken, "--write-media", mp3, "--write-subtitles", vtt],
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
      const sentences = narration.split(/(?<=[.!?…])\s+/).filter(Boolean);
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
  });
}

const timeline = {
  slug,
  title: script.title ?? slug,
  fps,
  theme: script.theme ?? undefined,
  music: script.music ?? null,
  scenes,
};
fs.writeFileSync(path.join(dir, "timeline.json"), JSON.stringify(timeline, null, 2));
const total = scenes.reduce((a, s) => a + s.durationInFrames, 0) / fps;
console.log(`timeline.json written: ${scenes.length} scenes, ${total.toFixed(1)}s${silent ? " (silent estimate)" : ""}`);
