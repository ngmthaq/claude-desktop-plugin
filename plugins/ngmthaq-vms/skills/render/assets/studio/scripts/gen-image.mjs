#!/usr/bin/env node
// vms gen-image: make an illustration with Stable Diffusion running on YOUR computer — free, no account,
// nothing leaves the machine. Talks to a local ComfyUI (default http://127.0.0.1:8188) or
// AUTOMATIC1111 / Forge WebUI started with --api (default http://127.0.0.1:7860).
//
//   node scripts/gen-image.mjs <slug> "<prompt>" --as <name> [--aspect 9:16|16:9|1:1] [--seed 42]
//        [--backend auto|comfy|a1111] [--url http://127.0.0.1:8188] [--model <checkpoint>]
//        [--steps 25] [--cfg 6] [--negative "…"] [--size 768x1344] [--workflow my-workflow.json] [--list-models]
//
// → public/videos/<slug>/img/<name>.png, plus an entry in credits.json (source: AI, model, seed, prompt).
// script.json "imageStyle" (e.g. "children's storybook watercolor, soft light") is appended to every prompt and
// "imageNegative" to the negative prompt, so all images of a video share one look. Same seed + prompt = same image.
//
// --workflow: a ComfyUI workflow exported with "Save (API Format)" (for Flux, LoRAs, upscalers…). Put the
// placeholders "{{prompt}}", "{{negative}}", {{seed}}, {{width}}, {{height}} where the values go; the first
// SaveImage node's output is used.

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] !== undefined && !args[i + 1].startsWith("--") ? args[i + 1] : def;
};
const flag = (name) => args.includes(`--${name}`);
const pos = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--") && !["list-models"].includes(args[i - 1].slice(2))));
const [slug, prompt] = pos;
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const usage = () => {
  console.error(fs.readFileSync(new URL(import.meta.url), "utf8").split("\n").slice(1, 19).map((l) => l.replace(/^\/\/ ?/, "")).join("\n"));
  process.exit(1);
};
if (!slug) usage();
const vdir = path.join(root, "public", "videos", slug);
const script = fs.existsSync(path.join(vdir, "script.json")) ? JSON.parse(fs.readFileSync(path.join(vdir, "script.json"), "utf8")) : {};

const COMFY = opt("url", null) ?? "http://127.0.0.1:8188";
const A1111 = opt("url", null) ?? "http://127.0.0.1:7860";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const getJson = async (url, init) => {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(init?.timeout ?? 8000) });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} ${url}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
};
const up = async (url) => {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(2500) });
    return r.ok;
  } catch {
    return false;
  }
};

let backend = opt("backend", "auto");
if (backend === "auto") {
  if (await up(`${COMFY}/system_stats`)) backend = "comfy";
  else if (await up(`${A1111}/sdapi/v1/sd-models`)) backend = "a1111";
  else {
    console.error(
      `No local Stable Diffusion server found (tried ComfyUI ${COMFY} and AUTOMATIC1111 ${A1111}).\n` +
        `Start one on your computer first, e.g. ComfyUI Desktop (https://www.comfy.org/download) with an SDXL checkpoint,\n` +
        `or AUTOMATIC1111/Forge with --api. Then re-run, or pass --url / --backend.`,
    );
    process.exit(2);
  }
}

const comfyModels = async () => {
  const info = await getJson(`${COMFY}/object_info/CheckpointLoaderSimple`);
  return info.CheckpointLoaderSimple?.input?.required?.ckpt_name?.[0] ?? [];
};
const a1111Models = async () => (await getJson(`${A1111}/sdapi/v1/sd-models`)).map((m) => m.title);

if (flag("list-models")) {
  const list = backend === "comfy" ? await comfyModels() : await a1111Models();
  console.log(`${backend} checkpoints:\n${list.map((m) => `  ${m}`).join("\n") || "  (none — put a .safetensors checkpoint in the models/checkpoints folder)"}`);
  process.exit(0);
}
if (!prompt) usage();
const name = opt("as", "");
if (!/^[A-Za-z0-9._-]+$/.test(name)) {
  console.error("--as <name> is required (letters, digits, . _ -), e.g. --as s03");
  process.exit(1);
}

let model = opt("model", null);
if (!model && backend === "comfy" && !opt("workflow", null)) {
  const list = await comfyModels();
  model = list.find((m) => /xl|sdxl|juggernaut|pony|illustrious/i.test(m)) ?? list[0];
  if (!model) {
    console.error("ComfyUI has no checkpoint installed. Download one (e.g. an SDXL model) into ComfyUI/models/checkpoints.");
    process.exit(2);
  }
}
let shownModel = model;
if (!model && backend === "a1111") {
  shownModel = (await getJson(`${A1111}/sdapi/v1/options`).catch(() => ({}))).sd_model_checkpoint ?? null;
}
const xl = !(model ?? shownModel) || /xl|sdxl|flux|pony|illustrious|juggernaut|sd3/i.test(model ?? shownModel ?? "") || Boolean(opt("workflow", null));
const aspect = opt("aspect", "9:16");
const SIZES = xl
  ? { "9:16": [768, 1344], "16:9": [1344, 768], "1:1": [1024, 1024], "2:3": [832, 1216], "3:2": [1216, 832] }
  : { "9:16": [512, 896], "16:9": [896, 512], "1:1": [640, 640], "2:3": [512, 768], "3:2": [768, 512] };
let [width, height] = SIZES[aspect] ?? SIZES["9:16"];
const sizeOpt = opt("size", null);
if (sizeOpt) [width, height] = sizeOpt.split("x").map((n) => parseInt(n, 10));

const hash = (s) => {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
};
const seed = parseInt(opt("seed", String(hash(`${slug}/${name}`) % 2 ** 31)), 10);
const steps = parseInt(opt("steps", xl ? "28" : "25"), 10);
const cfg = parseFloat(opt("cfg", xl ? "6" : "7"));
const style = script.imageStyle ? `, ${script.imageStyle}` : "";
const fullPrompt = `${prompt}${style}`;
const negative = opt("negative", script.imageNegative ?? "text, letters, watermark, signature, logo, blurry, lowres, deformed, extra fingers, bad anatomy");

console.log(`${backend} · ${shownModel ?? (backend === "comfy" ? "custom workflow" : "current model")} · ${width}×${height} · seed ${seed}\nprompt: ${fullPrompt}`);
let png;

if (backend === "comfy") {
  let workflow;
  const wf = opt("workflow", null);
  if (wf) {
    const esc = (s) => JSON.stringify(s).slice(1, -1);
    const raw = fs
      .readFileSync(path.resolve(wf), "utf8")
      .replaceAll("{{prompt}}", esc(fullPrompt))
      .replaceAll("{{negative}}", esc(negative))
      .replaceAll("{{seed}}", String(seed))
      .replaceAll("{{width}}", String(width))
      .replaceAll("{{height}}", String(height));
    workflow = JSON.parse(raw);
  } else {
    workflow = {
      "4": { class_type: "CheckpointLoaderSimple", inputs: { ckpt_name: model } },
      "5": { class_type: "EmptyLatentImage", inputs: { width, height, batch_size: 1 } },
      "6": { class_type: "CLIPTextEncode", inputs: { text: fullPrompt, clip: ["4", 1] } },
      "7": { class_type: "CLIPTextEncode", inputs: { text: negative, clip: ["4", 1] } },
      "3": {
        class_type: "KSampler",
        inputs: { seed, steps, cfg, sampler_name: "euler_ancestral", scheduler: "normal", denoise: 1, model: ["4", 0], positive: ["6", 0], negative: ["7", 0], latent_image: ["5", 0] },
      },
      "8": { class_type: "VAEDecode", inputs: { samples: ["3", 0], vae: ["4", 2] } },
      "9": { class_type: "SaveImage", inputs: { filename_prefix: `vms-${slug}-${name}`, images: ["8", 0] } },
    };
  }
  const { prompt_id } = await getJson(`${COMFY}/prompt`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: workflow, client_id: `vms-${process.pid}` }),
  });
  process.stdout.write("generating");
  const saveNode = Object.entries(workflow).find(([, n]) => n.class_type === "SaveImage")?.[0];
  let img;
  for (let i = 0; i < 1200 && !img; i++) {
    await sleep(1000);
    if (i % 5 === 0) process.stdout.write(".");
    const hist = await getJson(`${COMFY}/history/${prompt_id}`).catch(() => ({}));
    const entry = hist[prompt_id];
    if (entry?.status?.status_str === "error") {
      console.error(`\nComfyUI error: ${JSON.stringify(entry.status.messages?.slice(-1) ?? "").slice(0, 500)}`);
      process.exit(3);
    }
    const outs = entry?.outputs ?? {};
    img = (saveNode ? outs[saveNode]?.images?.[0] : undefined) ?? Object.values(outs).flatMap((o) => o.images ?? [])[0];
  }
  if (!img) {
    console.error("\nTimed out waiting for ComfyUI (20 min).");
    process.exit(3);
  }
  const u = new URL(`${COMFY}/view`);
  u.searchParams.set("filename", img.filename);
  u.searchParams.set("subfolder", img.subfolder ?? "");
  u.searchParams.set("type", img.type ?? "output");
  png = Buffer.from(await (await fetch(u)).arrayBuffer());
  console.log(" done");
} else {
  const body = {
    prompt: fullPrompt, negative_prompt: negative, width, height, steps, cfg_scale: cfg, seed,
    sampler_name: "Euler a", batch_size: 1, n_iter: 1,
    ...(model ? { override_settings: { sd_model_checkpoint: model }, override_settings_restore_afterwards: true } : {}),
  };
  process.stdout.write("generating… ");
  const res = await getJson(`${A1111}/sdapi/v1/txt2img`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    timeout: 20 * 60 * 1000,
  });
  png = Buffer.from(res.images[0], "base64");
  console.log("done");
}

const imgDir = path.join(vdir, "img");
fs.mkdirSync(imgDir, { recursive: true });
const dest = path.join(imgDir, `${name}.png`);
fs.writeFileSync(dest, png);
// small SD 1.5 outputs look soft at 1080p: upscale so the short side is ≥ 1080 (lanczos)
if (Math.min(width, height) < 1080 && spawnSync("ffmpeg", ["-version"], { stdio: "ignore" }).status === 0) {
  const k = 1080 / Math.min(width, height);
  const tmp = `${dest}.tmp.png`;
  const r = spawnSync("ffmpeg", ["-y", "-v", "error", "-i", dest, "-vf", `scale=${Math.round(width * k / 2) * 2}:${Math.round(height * k / 2) * 2}:flags=lanczos`, tmp]);
  if (r.status === 0) fs.renameSync(tmp, dest);
}

const creditsPath = path.join(vdir, "credits.json");
const credits = (fs.existsSync(creditsPath) ? JSON.parse(fs.readFileSync(creditsPath, "utf8")) : []).filter((c) => c.file !== `videos/${slug}/img/${name}.png`);
credits.push({
  file: `videos/${slug}/img/${name}.png`, title: name, creator: "AI-generated (local)", license: "own (AI-generated)",
  source: `AI (local Stable Diffusion: ${backend}${shownModel ? `, ${shownModel}` : ""})`, prompt: fullPrompt, negative, seed, width, height, needsAttribution: false,
});
fs.writeFileSync(creditsPath, JSON.stringify(credits, null, 2));
console.log(`→ public/videos/${slug}/img/${name}.png   use in script.json: "src": "videos/${slug}/img/${name}.png"`);
console.log("Remember: label the video as AI-generated content when posting (TikTok / YouTube).");
