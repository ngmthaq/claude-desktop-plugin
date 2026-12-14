#!/usr/bin/env node
// vms style options: one preview image per style option, drawn from the user's own topic, plus a
// page that shows every option as a card (number, name, image, look, why it fits) so the user can
// SEE the styles before choosing one.
//
// Usage: node scripts/style-options.mjs <slug> [--horizontal] [--keep]
//
// Reads  public/videos/<slug>/style-options.json:
//   {
//     "title": "Docker là gì?",          // the video idea, shown on the page
//     "language": "vi",
//     "options": [
//       { "style": "clay-diorama",        // a style id from STYLES.md
//         "look": "one line: what the video looks like in this style",
//         "why": "one line: why it fits this idea",
//         "recommended": true,           // optional, the lead's pick
//         "scene": { "type": "three", "narration": "…", "visual": { … } } }   // the style's signature
//     ]                                                                      // scene, about THIS topic
//   }
// Writes out/<slug>/style-options/<n>-<style>.png (9:16; 16:9 with --horizontal),
//        out/<slug>/style-options/sheet.png (all side by side) and
//        out/<slug>/style-options/index.html (the cards, open it in a browser).
// Each option is previewed as a one-scene temp video public/videos/<slug>--opt<n>/ (silent timing),
// deleted afterwards unless --keep.

import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith("--"));
const horizontal = args.includes("--horizontal");
const keep = args.includes("--keep");
if (!slug) {
  console.error("Usage: node scripts/style-options.mjs <slug> [--horizontal] [--keep]");
  process.exit(1);
}

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const optPath = path.join(root, "public", "videos", slug, "style-options.json");
if (!fs.existsSync(optPath)) {
  console.error(`Not found: ${optPath}`);
  process.exit(1);
}
const spec = JSON.parse(fs.readFileSync(optPath, "utf8"));
const options = spec.options || [];
if (options.length < 1) {
  console.error("style-options.json has no options.");
  process.exit(1);
}

// style ids and names, read from the presets so a typo is caught before rendering
const presetsSrc = fs.readFileSync(path.join(root, "src", "shared", "styles", "presets.ts"), "utf8");
const names = {};
for (const m of presetsSrc.matchAll(/id:\s*"([^"]+)",\s*no:\s*\d+,\s*name:\s*"([^"]+)"/g)) names[m[1]] = m[2];
const bad = options.filter((o) => !names[o.style]).map((o) => o.style);
if (bad.length) {
  console.error(`Unknown style id(s): ${bad.join(", ")} — see STYLES.md.`);
  process.exit(1);
}

const outDir = path.join(root, "out", slug, "style-options");
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

// 1. one temp video per option, with silent timing
const temps = [];
options.forEach((o, i) => {
  const n = i + 1;
  const tslug = `${slug}--opt${n}`;
  const dir = path.join(root, "public", "videos", tslug);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const scene = { id: "s01", narration: o.scene?.narration || spec.title || names[o.style], ...o.scene };
  scene.id = "s01";
  fs.writeFileSync(path.join(dir, "script.json"), JSON.stringify({
    slug: tslug, title: spec.title || slug, language: spec.language || "vi", fps: 30,
    style: o.style, scenes: [scene],
  }, null, 2));
  // images the scene points at must be visible to this temp video too: copy the slug's img/ folder
  const img = path.join(root, "public", "videos", slug, "img");
  if (fs.existsSync(img)) fs.cpSync(img, path.join(dir, "img"), { recursive: true });
  const r = spawnSync("node", [path.join(root, "scripts", "build-timeline.mjs"), tslug, "--silent", "--force"], { cwd: root, encoding: "utf8" });
  if (r.status !== 0) {
    console.error(`Option ${n} (${o.style}): timeline failed\n${r.stderr || r.stdout}`);
    process.exit(1);
  }
  temps.push({ n, o, tslug, dir });
});

// 2. bundle once, then one still per option near the end of its scene (everything revealed)
const browser = [];
for (const c of [process.env.REMOTION_BROWSER, "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"]) {
  if (c && fs.existsSync(c)) { browser.push(`--browser-executable=${c}`); break; }
}
const bundle = path.join(root, "out", slug, ".bundle-styles");
fs.rmSync(bundle, { recursive: true, force: true });
execFileSync("npx", ["remotion", "bundle", "src/index.ts", `--out-dir=${bundle}`, "--log=error"], { cwd: root, stdio: ["ignore", "ignore", "inherit"] });

const comp = horizontal ? "Horizontal" : "Vertical";
const files = [];
let failed = 0;
for (const t of temps) {
  const tl = JSON.parse(fs.readFileSync(path.join(t.dir, "timeline.json"), "utf8"));
  const d = tl.scenes[0].durationInFrames;
  const frame = Math.max(0, Math.round(d * 0.8));
  const file = path.join(outDir, `${t.n}-${t.o.style}.png`);
  try {
    execFileSync("npx", ["remotion", "still", bundle, comp, file, `--frame=${frame}`,
      `--props=${JSON.stringify({ slug: t.tslug })}`, "--gl=angle", "--scale=0.5", ...browser, "--log=error"],
      { cwd: root, stdio: ["ignore", "ignore", "inherit"] });
    files.push({ ...t, file });
    console.log(`option ${t.n}: ${t.o.style} → ${path.relative(root, file)}`);
  } catch {
    failed++;
    console.error(`option ${t.n}: ${t.o.style} — still failed (check its scene visual against SCENES.md)`);
  }
}
fs.rmSync(bundle, { recursive: true, force: true });
if (!keep) for (const t of temps) fs.rmSync(t.dir, { recursive: true, force: true });

// 3. a side-by-side sheet (needs ffmpeg; skipped without it)
if (files.length > 1) {
  const h = horizontal ? 270 : 480;
  const inputs = files.flatMap((f) => ["-i", f.file]);
  const scale = files.map((_, i) => `[${i}:v]scale=-2:${h},pad=iw+16:ih:8:0:white[v${i}]`).join(";");
  const stack = files.map((_, i) => `[v${i}]`).join("") + `hstack=inputs=${files.length}`;
  const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", ...inputs, "-filter_complex", `${scale};${stack}`,
    path.join(outDir, "sheet.png")], { encoding: "utf8" });
  if (r.status !== 0) console.error("sheet.png skipped (ffmpeg missing or failed)");
}

// 4. the cards page
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const vi = (spec.language || "vi") === "vi";
const T = vi
  ? { rec: "Đề xuất", pick: "Chọn style cho", sub: "Mỗi ảnh là cảnh đặc trưng của style, vẽ từ chính chủ đề của bạn. Trả lời bằng số thứ tự.", none: "chưa có ảnh" }
  : { rec: "Recommended", pick: "Pick a style for", sub: "Each image is the style's signature scene, drawn from your own topic. Reply with a number.", none: "no preview" };
const cards = temps.map((t) => {
  const f = files.find((x) => x.n === t.n);
  const img = f ? `<img src="${path.basename(f.file)}" alt="${esc(names[t.o.style])}">` : `<div class="miss">${T.none}</div>`;
  return `<article class="${t.o.recommended ? "rec" : ""}">
  <header><span class="num">${t.n}</span><h2>${esc(names[t.o.style])} <code>${esc(t.o.style)}</code></h2>${t.o.recommended ? `<span class="badge">${T.rec}</span>` : ""}</header>
  ${img}
  <p>${esc(t.o.look)}</p>
  <p class="why">${esc(t.o.why)}</p>
</article>`;
}).join("\n");
fs.writeFileSync(path.join(outDir, "index.html"), `<!DOCTYPE html>
<html lang="${esc(spec.language || "vi")}"><head><meta charset="utf-8"><title>Chọn style — ${esc(spec.title || slug)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body{margin:0;padding:24px;font:15px/1.45 system-ui,-apple-system,sans-serif;background:#f4f2ee;color:#1d1b22}
  h1{font-size:20px;margin:0 0 4px} .sub{color:#666;margin:0 0 20px}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(${horizontal ? 360 : 220}px,1fr));gap:18px}
  article{position:relative;background:#fff;border-radius:14px;padding:12px;box-shadow:0 1px 4px #0002}
  article.rec{outline:3px solid #ff7a45}
  img{width:100%;border-radius:8px;display:block;background:#ddd}
  .miss{aspect-ratio:${horizontal ? "16/9" : "9/16"};display:grid;place-items:center;background:#eee;border-radius:8px;color:#888}
  header{display:flex;align-items:center;gap:8px;margin:0 0 10px}
  .num{flex:none;width:30px;height:30px;border-radius:50%;background:#1d1b22;color:#fff;
       display:grid;place-items:center;font-weight:700;font-size:16px}
  .badge{margin-left:auto;white-space:nowrap;background:#ff7a45;color:#fff;border-radius:99px;padding:3px 10px;font-size:12px;font-weight:700}
  h2{flex:1;min-width:0;font-size:16px;margin:0;line-height:1.2} h2 code{display:block} code{font-size:12px;color:#777;font-weight:400}
  img+p,.miss+p{margin-top:10px}
  p{margin:4px 0} .why{color:#555}
</style></head><body>
<h1>${T.pick}: ${esc(spec.title || slug)}</h1>
<p class="sub">${T.sub}</p>
<div class="grid">
${cards}
</div></body></html>
`);
console.log(`→ ${path.relative(root, outDir)}/index.html${failed ? ` (${failed} option(s) without a preview)` : ""}`);
