#!/usr/bin/env node
// vms assets: find free images (CC0 / public domain) and bring any image or 3D model into a video,
// recording where it came from and its license in public/videos/<slug>/credits.json.
// No API key, no paid service. Needs Node 20+ and ffmpeg (resizing, contact sheets).
//
//   node scripts/assets.mjs search <slug> "<query>" [--source openverse|wikimedia] [--license free|by] [--n 8] [--shape tall|wide|square]
//        → numbered results, thumbnails in out/<slug>/thumbs/ and one contact sheet out/<slug>/thumbs/sheet.jpg (look at it)
//   node scripts/assets.mjs get <slug> <n> --as <name>         download result n of the last search → public/videos/<slug>/img/<name>.jpg
//   node scripts/assets.mjs url <slug> <https-url> --as <name> --license "<license>" [--credit "<who / where>"] [--dir img|models]
//        any file you found yourself (an image, or a .glb/.gltf model from Poly Pizza, Kenney, Quaternius…)
//   node scripts/assets.mjs add <slug> <local-file> --as <name> [--credit "…"]     the user's own image or model (license "own")
//   node scripts/assets.mjs cutout <slug> <name> [--model m] [--soft|--alpha-cut 96]   remove the background of img/<name>.* → img/<name>.png
//        (for collage cut-outs; uses rembg locally: pip install "rembg[cli]" — free, MIT, nothing uploaded)
//   node scripts/assets.mjs credits <slug>                     credit lines to paste into the video description
//
// --license free (default): CC0 and public-domain only — no attribution needed, commercial use OK.
// --license by: also CC BY / CC BY-SA (commercial use OK, but the creator MUST be credited in the video description).
// NC (non-commercial) and ND (no-derivatives) licenses are always excluded: a monetised channel can't use them.

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const UA = "vms-studio/1.4 (https://github.com/ngmthaq/claude-desktop-plugin; video maker)";
const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] !== undefined && !args[i + 1].startsWith("--") ? args[i + 1] : def;
};
const flag = (name) => args.includes(`--${name}`);
const pos = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));
const [cmd, slug, a3] = pos;
const usage = () => {
  console.error(fs.readFileSync(new URL(import.meta.url), "utf8").split("\n").slice(1, 18).map((l) => l.replace(/^\/\/ ?/, "")).join("\n"));
  process.exit(1);
};
if (!cmd || !slug) usage();

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const vdir = path.join(root, "public", "videos", slug);
const imgDir = path.join(vdir, "img");
const thumbs = path.join(root, "out", slug, "thumbs");
const lastSearch = path.join(root, "out", slug, "last-search.json");
const creditsPath = path.join(vdir, "credits.json");
if (!fs.existsSync(vdir)) {
  console.error(`No video folder ${vdir} — write script.json first (ngmthaq-vms:script).`);
  process.exit(1);
}

const hasFfmpeg = () => spawnSync("ffmpeg", ["-version"], { stdio: "ignore" }).status === 0;
const readCredits = () => (fs.existsSync(creditsPath) ? JSON.parse(fs.readFileSync(creditsPath, "utf8")) : []);
const writeCredit = (c) => {
  const list = readCredits().filter((x) => x.file !== c.file);
  list.push(c);
  fs.writeFileSync(creditsPath, JSON.stringify(list, null, 2));
};
// Commons wraps metadata in HTML with hidden twins (<span style="display:none">Unknown author</span>,
// "label QS:…" divs): drop hidden elements first, or names come out doubled ("AnonymousUnknown author").
const stripHtml = (s) =>
  String(s ?? "")
    .replace(/<(\w+)[^>]*style="[^"]*display:\s*none[^"]*"[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const safeName = (n) => {
  if (!n || !/^[A-Za-z0-9._-]+$/.test(n)) {
    console.error(`--as must be a simple file name (letters, digits, . _ -), e.g. --as s03`);
    process.exit(1);
  }
  return n.replace(/\.[a-z0-9]+$/i, "");
};

async function download(url, file) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  return file;
}

/** Re-encode to a JPEG no wider/taller than 2400 px (keeps renders fast); small images are upscaled to ≥1080 short side. */
function normalizeImage(src, dest) {
  if (!hasFfmpeg()) {
    fs.copyFileSync(src, dest);
    return dest;
  }
  const vf = "scale='if(gt(iw,ih),min(2400,max(iw,1920)),-2)':'if(gt(iw,ih),-2,min(2400,max(ih,1920)))':flags=lanczos";
  const r = spawnSync("ffmpeg", ["-y", "-v", "error", "-i", src, "-vf", vf, "-q:v", "3", dest], { stdio: ["ignore", "ignore", "inherit"] });
  if (r.status !== 0) fs.copyFileSync(src, dest);
  return dest;
}

// ---- search providers ---------------------------------------------------------------------------

async function searchOpenverse(q, license, n, shape) {
  const lic = license === "by" ? "cc0,pdm,by,by-sa" : "cc0,pdm";
  const u = new URL("https://api.openverse.org/v1/images/");
  u.searchParams.set("q", q);
  u.searchParams.set("license", lic);
  u.searchParams.set("license_type", "commercial");
  u.searchParams.set("page_size", String(Math.min(20, n)));
  u.searchParams.set("mature", "false");
  if (shape) u.searchParams.set("aspect_ratio", shape);
  const res = await fetch(u, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`Openverse ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.results.map((r) => ({
    title: r.title || "(untitled)",
    creator: r.creator || "unknown",
    license: `${r.license.toUpperCase()}${r.license_version && r.license !== "pdm" && r.license !== "cc0" ? ` ${r.license_version}` : ""}`,
    licenseUrl: r.license_url,
    page: r.foreign_landing_url,
    source: `Openverse / ${r.source}`,
    full: r.url,
    thumb: r.thumbnail ?? r.url,
    width: r.width,
    height: r.height,
    needsAttribution: !["cc0", "pdm"].includes(r.license),
  }));
}

async function searchWikimedia(q, license, n, shape) {
  const u = new URL("https://commons.wikimedia.org/w/api.php");
  Object.entries({
    action: "query", format: "json", generator: "search", gsrsearch: `${q} filetype:bitmap`, gsrnamespace: "6",
    gsrlimit: String(Math.min(50, n * 4)), prop: "imageinfo", iiprop: "url|size|extmetadata|mime", iiurlwidth: "480", origin: "*",
  }).forEach(([k, v]) => u.searchParams.set(k, v));
  const res = await fetch(u, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`Wikimedia ${res.status}`);
  const data = await res.json();
  const pages = Object.values(data.query?.pages ?? {}).sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
  const out = [];
  for (const p of pages) {
    const ii = p.imageinfo?.[0];
    if (!ii || !/^image\/(jpeg|png|webp)/.test(ii.mime)) continue;
    const m = ii.extmetadata ?? {};
    const lic = stripHtml(m.LicenseShortName?.value);
    const free = /^(cc0|public domain|pd\b|pd-)/i.test(lic);
    const by = /^cc[- ]by(-sa)?[- ]\d/i.test(lic) && !/nc|nd/i.test(lic);
    if (!(free || (license === "by" && by))) continue;
    const ratio = ii.width / ii.height;
    if (shape === "tall" && ratio > 0.9) continue;
    if (shape === "wide" && ratio < 1.1) continue;
    if (shape === "square" && (ratio < 0.8 || ratio > 1.25)) continue;
    const big = ii.width > 1920 && ii.thumburl ? ii.thumburl.replace(/\/480px-/, "/1920px-") : ii.url;
    out.push({
      title: stripHtml(m.ObjectName?.value) || p.title.replace(/^File:/, ""),
      creator: stripHtml(m.Artist?.value) || "unknown",
      license: lic,
      licenseUrl: stripHtml(m.LicenseUrl?.value) || undefined,
      page: ii.descriptionurl,
      source: "Wikimedia Commons",
      full: big,
      thumb: ii.thumburl ?? ii.url,
      width: ii.width,
      height: ii.height,
      needsAttribution: !free,
    });
    if (out.length >= n) break;
  }
  return out;
}

// ---- commands -----------------------------------------------------------------------------------

if (cmd === "search") {
  const q = a3;
  if (!q) usage();
  const source = opt("source", "openverse");
  const license = opt("license", "free");
  const n = Math.max(1, Math.min(12, parseInt(opt("n", "8"), 10) || 8));
  const shape = opt("shape", undefined);
  let results;
  try {
    results = source === "wikimedia" ? await searchWikimedia(q, license, n, shape) : await searchOpenverse(q, license, n, shape);
  } catch (e) {
    console.error(`Search failed (${source}): ${e.message}\nThis needs internet access. Try --source ${source === "wikimedia" ? "openverse" : "wikimedia"}, or run it on your own computer.`);
    process.exit(2);
  }
  results = results.slice(0, n);
  if (!results.length) {
    console.log(`No ${license === "by" ? "CC0 / public-domain / CC BY" : "CC0 / public-domain"} results for "${q}" on ${source}. Try English keywords, --source ${source === "wikimedia" ? "openverse" : "wikimedia"}, or --license by.`);
    process.exit(0);
  }
  fs.rmSync(thumbs, { recursive: true, force: true });
  fs.mkdirSync(thumbs, { recursive: true });
  fs.writeFileSync(lastSearch, JSON.stringify({ query: q, source, results }, null, 2));
  await Promise.all(
    results.map((r, i) => download(r.thumb, path.join(thumbs, `${String(i + 1).padStart(2, "0")}.img`)).catch(() => null)),
  );
  results.forEach((r, i) =>
    console.log(`${i + 1}. ${r.title.slice(0, 70)} — ${r.creator.slice(0, 40)} · ${r.license} · ${r.width}×${r.height}${r.needsAttribution ? " · CREDIT REQUIRED" : ""}`),
  );
  if (hasFfmpeg()) {
    const files = fs.readdirSync(thumbs).filter((f) => f.endsWith(".img")).sort();
    const inputs = files.flatMap((f) => ["-i", path.join(thumbs, f)]);
    const cols = Math.min(4, files.length);
    const rows = Math.ceil(files.length / cols);
    const pads = files.map((_, i) => `[${i}:v]scale=320:320:force_original_aspect_ratio=decrease,pad=320:320:(ow-iw)/2:(oh-ih)/2:color=0x222222[v${i}]`);
    const fill = Array.from({ length: cols * rows - files.length }, (_, k) => `color=c=0x222222:s=320x320:d=1[e${k}]`);
    const all = [...files.map((_, i) => `[v${i}]`), ...fill.map((_, k) => `[e${k}]`)].join("");
    const graph = [...pads, ...fill, `${all}xstack=inputs=${cols * rows}:layout=${Array.from({ length: cols * rows }, (_, i) => `${(i % cols) * 320}_${Math.floor(i / cols) * 320}`).join("|")}[out]`].join(";");
    const r = spawnSync("ffmpeg", ["-y", "-v", "error", ...inputs, "-filter_complex", graph, "-map", "[out]", "-frames:v", "1", path.join(thumbs, "sheet.jpg")], { stdio: ["ignore", "ignore", "pipe"] });
    if (r.status === 0) console.log(`\nContact sheet (left→right, top→bottom = 1, 2, 3…): out/${slug}/thumbs/sheet.jpg`);
  }
  console.log(`Download one with: node scripts/assets.mjs get ${slug} <n> --as <name>`);
} else if (cmd === "get") {
  const n = parseInt(a3, 10);
  const name = safeName(opt("as", ""));
  if (!fs.existsSync(lastSearch)) {
    console.error(`No previous search for ${slug} — run: node scripts/assets.mjs search ${slug} "<query>"`);
    process.exit(1);
  }
  const { results, query } = JSON.parse(fs.readFileSync(lastSearch, "utf8"));
  const r = results[n - 1];
  if (!r) {
    console.error(`No result #${a3} (last search "${query}" had ${results.length}).`);
    process.exit(1);
  }
  const tmp = path.join(root, "out", slug, `.dl-${name}`);
  await download(r.full, tmp);
  fs.mkdirSync(imgDir, { recursive: true });
  const dest = path.join(imgDir, `${name}.jpg`);
  normalizeImage(tmp, dest);
  fs.rmSync(tmp, { force: true });
  writeCredit({
    file: `videos/${slug}/img/${name}.jpg`, title: r.title, creator: r.creator, license: r.license, licenseUrl: r.licenseUrl,
    source: r.source, url: r.page, needsAttribution: r.needsAttribution,
  });
  console.log(`→ public/videos/${slug}/img/${name}.jpg   use in script.json: "src": "videos/${slug}/img/${name}.jpg"`);
  console.log(r.needsAttribution ? `Credit required: ${r.title} — ${r.creator} (${r.license})` : `${r.license}: no attribution required (credit is still kept in credits.json).`);
} else if (cmd === "url" || cmd === "add") {
  const name = safeName(opt("as", ""));
  const from = a3;
  if (!from) usage();
  const ext = (path.extname(new URL(from, "file:///").pathname).toLowerCase() || ".jpg").replace(".jpeg", ".jpg");
  const isModel = [".glb", ".gltf"].includes(ext);
  const isImage = [".jpg", ".png", ".webp", ".gif", ".bmp", ".tif", ".tiff"].includes(ext);
  if (!isModel && !isImage && ext !== ".svg") {
    console.error(`Unsupported file type ${ext} (images: jpg png webp svg… · models: glb gltf)`);
    process.exit(1);
  }
  const license = cmd === "add" ? opt("license", "own") : opt("license", "");
  if (!license) {
    console.error(`--license is required for downloaded files (e.g. --license CC0). Only use files you are allowed to use commercially.`);
    process.exit(1);
  }
  if (/\bnc\b|non-?commercial|\bnd\b|no-?deriv/i.test(license)) {
    console.error(`License "${license}" does not allow use in a monetised video (NC / ND). Pick another file.`);
    process.exit(1);
  }
  const dirName = opt("dir", isModel ? "models" : "img");
  const outDir = dirName === "models" ? path.join(root, "public", "models") : imgDir;
  fs.mkdirSync(outDir, { recursive: true });
  const outExt = isImage ? ".jpg" : ext;
  const dest = path.join(outDir, `${name}${outExt}`);
  const tmp = path.join(root, "out", slug, `.dl-${name}${ext}`);
  fs.mkdirSync(path.dirname(tmp), { recursive: true });
  if (cmd === "url") await download(from, tmp);
  else fs.copyFileSync(path.resolve(from), tmp);
  if (isImage) normalizeImage(tmp, dest);
  else fs.copyFileSync(tmp, dest);
  fs.rmSync(tmp, { force: true });
  const rel = dirName === "models" ? `models/${name}${outExt}` : `videos/${slug}/img/${name}${outExt}`;
  const free = /^(cc0|pdm|public domain|own)/i.test(license);
  writeCredit({ file: rel, title: name, creator: opt("credit", cmd === "add" ? "own" : "unknown"), license, source: cmd === "url" ? new URL(from).hostname : "own file", url: cmd === "url" ? from : undefined, needsAttribution: !free });
  console.log(`→ public/${rel}   use in script.json: "src": "${rel}"`);
} else if (cmd === "cutout") {
  const name = safeName(a3 ?? "");
  const found = fs.existsSync(imgDir) ? fs.readdirSync(imgDir).find((f) => f.replace(/\.[^.]+$/, "") === name && !f.endsWith("-cut.png")) : null;
  if (!found) {
    console.error(`No image named ${name}.* in public/videos/${slug}/img/ — get one first (search/get, add or url).`);
    process.exit(1);
  }
  const input = path.join(imgDir, found);
  const output = path.join(imgDir, found.endsWith(".png") ? `${name}-cut.png` : `${name}.png`);
  const has = spawnSync("rembg", ["--help"], { stdio: "ignore" }).status === 0;
  if (!has) {
    console.error(
      'rembg is not installed. Install it once (free, MIT, runs on this computer):\n  pip install "rembg[cli]"\n' +
        "The first run downloads its model (~170 MB). Then run this command again.",
    );
    process.exit(2);
  }
  const r = spawnSync("rembg", ["i", "-m", opt("model", "u2net_human_seg"), input, output], { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
  // Old engravings and photos leave a faint, half-transparent ghost of their background; the collage's
  // white sticker border then outlines it as a coloured smudge. Drop alpha below the cut (0–255,
  // default 96) so only the subject is left; --soft keeps rembg's mask as it is.
  if (!flag("soft") && hasFfmpeg()) {
    const cut = Math.max(0, Math.min(254, parseInt(opt("alpha-cut", "96"), 10) || 96));
    const tmp = output.replace(/\.png$/, ".tmp.png");
    const c = spawnSync("ffmpeg", ["-y", "-v", "error", "-i", output, "-vf", `format=rgba,lut=a='if(lt(val,${cut}),0,val)'`, tmp], { stdio: ["ignore", "ignore", "inherit"] });
    if (c.status === 0) fs.renameSync(tmp, output);
    else fs.rmSync(tmp, { force: true });
  }
  const list = readCredits();
  const src = list.find((c) => c.file === `videos/${slug}/img/${found}`);
  if (src) writeCredit({ ...src, file: `videos/${slug}/img/${path.basename(output)}`, title: `${src.title} (đã tách nền)` });
  console.log(`→ public/videos/${slug}/img/${path.basename(output)}   use with "cutout": true in a collage photo`);
} else if (cmd === "credits") {
  const list = readCredits();
  if (!list.length) {
    console.log("No third-party assets recorded.");
    process.exit(0);
  }
  // one line per source: a cut-out (or any re-saved copy) of the same picture shares its URL
  const seen = new Set();
  const lines = list
    .filter((c) => !/^own/i.test(c.license))
    .filter((c) => {
      const key = c.url || `${c.title}|${c.creator}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((c) => `- ${c.title}${c.creator && c.creator !== "unknown" ? ` — ${c.creator}` : ""} (${c.license}${c.source ? `, ${c.source}` : ""})${c.url ? ` ${c.url}` : ""}`);
  const ai = list.filter((c) => /^ai/i.test(c.source ?? ""));
  console.log(lines.length ? `Hình ảnh / mô hình:\n${lines.join("\n")}` : "Only own / AI-generated assets.");
  if (ai.length) console.log(`\n${ai.length} AI-generated image(s): turn on the platform's AI-generated content label when posting.`);
  const must = list.filter((c) => c.needsAttribution);
  if (must.length) console.log(`\n${must.length} file(s) REQUIRE the credit above in the description.`);
} else {
  usage();
}
