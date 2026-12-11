# Page Kit — the base of every run view

Copy the skeleton below into `index.html` **as it is**, with the shell command in the skill (do not type it out: it is about 7k tokens). Then fill `<main>` with sections built from the components further down. The kit gives every run view the same look, light and dark mode, and the small scripts that draw graph lines, switch tabs, filter, sort and zoom. You write the content and the diagrams.

## Rules for the page

- **One file, fully offline.** All CSS and JS stay inline. No `<script src>`, no CDN, no web fonts, no `fetch`. The page opens from `file://` with no network. Diagrams are inline SVG that you draw (see "SVG diagrams").
- **Images:** only relative paths inside the run folder, like `evidence/browser/TC-01-fail.png`. Never embed secrets or personal data.
- **Escape text.** Write `<` as `&lt;` and `&` as `&amp;` in every text you copy from a doc. Placeholders like `<slug>` must show as text.
- **Status values** use these names everywhere (`data-status`, `.pill`, `.stat`): `pass`, `fail`, `blocked`, `skip`, `run`, `now`, `todo`, `done`, `stop`. `now` marks where the run is.
- **Graph lines are drawn by the script.** Give each node `data-node="id"` and list the nodes it depends on in `data-deps="id1 id2"`. Never compute coordinates by hand.
- **No empty diagrams.** If a file has no data for a diagram, leave the diagram out.

## Skeleton

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{Run name} — Run View</title>
<style>
:root{--bg:#f6f7f9;--surface:#fff;--surface-2:#f0f2f5;--text:#1b1f24;--muted:#5b6470;--border:#dde1e6;--accent:#3b5bdb;--accent-soft:#e7ecff;--pass:#2f9e44;--pass-soft:#e6f4ea;--fail:#e03131;--fail-soft:#fdecec;--blocked:#e8890c;--blocked-soft:#fff3e0;--skip:#868e96;--skip-soft:#f1f3f5;--run:#1c7ed6;--run-soft:#e7f1fb;--radius:10px;--shadow:0 1px 2px rgba(0,0,0,.06),0 2px 8px rgba(0,0,0,.04);color-scheme:light}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--bg:#0f1115;--surface:#171a21;--surface-2:#1f232c;--text:#e6e8eb;--muted:#9aa3ae;--border:#2b313c;--accent:#7c93ff;--accent-soft:#1e2647;--pass:#51cf66;--pass-soft:#16301d;--fail:#ff6b6b;--fail-soft:#3a1a1a;--blocked:#ffa94d;--blocked-soft:#3a2a12;--skip:#adb5bd;--skip-soft:#24282f;--run:#4dabf7;--run-soft:#132a3f;--shadow:none;color-scheme:dark}}
:root[data-theme=dark]{--bg:#0f1115;--surface:#171a21;--surface-2:#1f232c;--text:#e6e8eb;--muted:#9aa3ae;--border:#2b313c;--accent:#7c93ff;--accent-soft:#1e2647;--pass:#51cf66;--pass-soft:#16301d;--fail:#ff6b6b;--fail-soft:#3a1a1a;--blocked:#ffa94d;--blocked-soft:#3a2a12;--skip:#adb5bd;--skip-soft:#24282f;--run:#4dabf7;--run-soft:#132a3f;--shadow:none;color-scheme:dark}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:16px}
body{margin:0;background:var(--bg);color:var(--text);font:15px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif}
a{color:var(--accent)}
code,pre{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.88em}
.layout{display:grid;grid-template-columns:220px minmax(0,1fr);gap:28px;max-width:1320px;margin:0 auto;padding:24px}
nav.toc{position:sticky;top:24px;align-self:start;max-height:calc(100vh - 48px);overflow:auto}
nav.toc a{display:block;padding:5px 10px;border-radius:6px;color:var(--muted);text-decoration:none;font-size:14px}
nav.toc a:hover{background:var(--surface-2);color:var(--text)}
nav.toc a.active{background:var(--accent-soft);color:var(--accent);font-weight:600}
nav.toc .tools{display:flex;gap:6px;margin-top:14px;padding:0 10px}
button{font:inherit;font-size:13px;cursor:pointer;border:1px solid var(--border);background:var(--surface);color:var(--text);border-radius:6px;padding:4px 10px}
button:hover{border-color:var(--accent)}
main{min-width:0}
section.block{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);box-shadow:var(--shadow);padding:22px 24px;margin-bottom:22px}
section.block>h2{margin:0 0 4px;font-size:20px}
.sub{color:var(--muted);font-size:13px;margin:0 0 16px}
.sub a{color:var(--muted)}
h3{font-size:16px;margin:22px 0 10px}
.hero{padding:6px 0 18px}
.eyebrow{color:var(--muted);font-size:13px;letter-spacing:.04em;text-transform:uppercase}
.hero h1{margin:4px 0 8px;font-size:28px;line-height:1.25}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
.chip{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--border);background:var(--surface);border-radius:999px;padding:2px 10px;font-size:13px;color:var(--muted);text-decoration:none}
.pill{display:inline-block;border-radius:999px;padding:1px 9px;font-size:12px;font-weight:600;white-space:nowrap;background:var(--skip-soft);color:var(--skip)}
.pill.pass,.pill.done{background:var(--pass-soft);color:var(--pass)}
.pill.fail,.pill.stop{background:var(--fail-soft);color:var(--fail)}
.pill.blocked{background:var(--blocked-soft);color:var(--blocked)}
.pill.run{background:var(--run-soft);color:var(--run)}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;margin:12px 0}
.stat{border:1px solid var(--border);border-radius:var(--radius);padding:12px 14px;background:var(--surface)}
.stat b{display:block;font-size:26px;line-height:1.2}
.stat span{color:var(--muted);font-size:13px}
.stat.pass b,.stat.done b{color:var(--pass)}.stat.fail b,.stat.stop b{color:var(--fail)}.stat.blocked b{color:var(--blocked)}.stat.run b{color:var(--run)}.stat.skip b{color:var(--skip)}
.flow{display:flex;flex-wrap:wrap;gap:10px 28px;align-items:stretch;margin:12px 0}
.step{position:relative;min-width:120px;flex:1 1 120px;border:1px solid var(--border);border-top:4px solid var(--skip);border-radius:var(--radius);padding:10px 12px;background:var(--surface)}
.step:not(:last-child)::after{content:"→";position:absolute;right:-22px;top:50%;transform:translateY(-50%);color:var(--muted);font-size:18px}
.step b{display:block}
.step small{color:var(--muted);display:block}
.step[data-status=done],.step[data-status=pass]{border-top-color:var(--pass)}.step[data-status=run]{border-top-color:var(--run)}.step[data-status=fail],.step[data-status=stop]{border-top-color:var(--fail)}.step[data-status=blocked]{border-top-color:var(--blocked)}
.graph{position:relative;display:flex;gap:56px;overflow-x:auto;overflow-y:hidden;padding:8px 4px 12px}
.graph.vertical{flex-direction:column;gap:36px}
.graph .col{display:flex;flex-direction:column;justify-content:center;gap:14px;flex:0 0 auto;position:relative;z-index:1}
.graph.vertical .col{flex-direction:row;flex-wrap:wrap;justify-content:center}
.graph .col>h4{margin:0;color:var(--muted);font-size:12px;text-transform:uppercase;letter-spacing:.04em}
.node{position:relative;z-index:1;width:230px;border:1px solid var(--border);border-left:4px solid var(--skip);border-radius:8px;padding:8px 10px;background:var(--surface);cursor:pointer;transition:opacity .15s}
.node[data-status=done],.node[data-status=pass]{border-left-color:var(--pass)}.node[data-status=run]{border-left-color:var(--run)}.node[data-status=fail],.node[data-status=stop]{border-left-color:var(--fail)}.node[data-status=blocked]{border-left-color:var(--blocked)}
.node b{display:block;font-size:14px}
.node small{color:var(--muted)}
.node.center{border:2px solid var(--accent);background:var(--accent-soft)}
.graph.focusing .node:not(.rel){opacity:.3}
svg.edges{position:absolute;left:0;top:0;pointer-events:none;z-index:0;overflow:visible}
svg.edges path{fill:none;stroke:var(--border);stroke-width:2}
svg.edges path.rel{stroke:var(--accent)}
svg.edges marker path{fill:var(--muted);stroke:none}
.lanes{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}
.lane{background:var(--surface-2);border-radius:var(--radius);padding:10px}
.lane>h4{margin:0 0 8px;font-size:13px;display:flex;justify-content:space-between}
.lane .node{width:auto;margin-bottom:8px}
.donut-wrap{display:flex;gap:24px;align-items:center;flex-wrap:wrap}
.donut{--a:0;--b:0;--c:0;width:150px;height:150px;border-radius:50%;background:conic-gradient(var(--pass) 0 calc(var(--a)*1%),var(--fail) 0 calc((var(--a) + var(--b))*1%),var(--blocked) 0 calc((var(--a) + var(--b) + var(--c))*1%),var(--skip) 0);display:grid;place-items:center}
.donut::after{content:attr(data-label);width:96px;height:96px;border-radius:50%;background:var(--surface);display:grid;place-items:center;font-weight:700;font-size:20px;text-align:center;line-height:1.1}
.legend{display:grid;gap:4px;font-size:14px}
.legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;background:var(--skip)}
.legend i.pass{background:var(--pass)}.legend i.fail{background:var(--fail)}.legend i.blocked{background:var(--blocked)}.legend i.run{background:var(--run)}
.bars{display:grid;gap:8px}
.bar{display:grid;grid-template-columns:minmax(90px,200px) 1fr auto;gap:10px;align-items:center;font-size:14px}
.track{height:12px;border-radius:6px;background:var(--surface-2);display:flex;overflow:hidden}
.track>span{display:block;height:100%;background:var(--accent)}
.track>.pass{background:var(--pass)}.track>.fail{background:var(--fail)}.track>.blocked{background:var(--blocked)}.track>.skip{background:var(--skip)}
table{border-collapse:collapse;width:100%;font-size:14px;margin:8px 0}
th,td{border:1px solid var(--border);padding:6px 9px;text-align:left;vertical-align:top}
th{background:var(--surface-2);font-weight:600}
table.sortable th{cursor:pointer;user-select:none}
table.sortable th::after{content:" ↕";color:var(--muted);font-size:11px}
.table-wrap{overflow-x:auto}
table.matrix td,table.matrix th{text-align:center;padding:4px 6px}
table.matrix td:first-child,table.matrix th:first-child{text-align:left}
table.matrix td.hit{background:var(--pass-soft);color:var(--pass);font-weight:700}
table.matrix td.miss{background:var(--fail-soft)}
table.matrix tr.gap td:first-child{color:var(--fail);font-weight:600}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}
.card{border:1px solid var(--border);border-radius:var(--radius);padding:12px 14px;background:var(--surface)}
.card[data-status=fail],.card[data-status=stop]{border-left:4px solid var(--fail)}.card[data-status=blocked]{border-left:4px solid var(--blocked)}.card[data-status=pass],.card[data-status=done]{border-left:4px solid var(--pass)}.card[data-status=run]{border-left:4px solid var(--run)}
.card h4{margin:0 0 6px;font-size:15px}
.card img{max-height:240px;object-fit:contain;background:var(--surface-2);border-radius:6px;margin-top:8px}
.card dl{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;margin:6px 0 0;font-size:14px}
.card dt{color:var(--muted)}.card dd{margin:0}
.checks{list-style:none;padding:0;margin:8px 0;display:grid;gap:6px}
.checks li{display:flex;gap:8px;align-items:flex-start;padding:8px 10px;border:1px solid var(--border);border-radius:8px}
.checks li::before{content:"○";color:var(--muted);font-weight:700}
.checks li[data-status=done]::before,.checks li[data-status=pass]::before{content:"✓";color:var(--pass)}
.checks li[data-status=fail]::before{content:"✕";color:var(--fail)}
.timeline{list-style:none;margin:8px 0;padding:0 0 0 18px;border-left:2px solid var(--border)}
.timeline li{position:relative;margin:0 0 14px}
.timeline li::before{content:"";position:absolute;left:-25px;top:6px;width:12px;height:12px;border-radius:50%;background:var(--skip);border:2px solid var(--surface)}
.timeline li[data-status=done]::before,.timeline li[data-status=pass]::before{background:var(--pass)}.timeline li[data-status=run]::before{background:var(--run)}.timeline li[data-status=fail]::before,.timeline li[data-status=stop]::before{background:var(--fail)}.timeline li[data-status=blocked]::before{background:var(--blocked)}
.tree,.tree ul{list-style:none;margin:0;padding-left:18px}
.tree{padding-left:0}
.tree li{position:relative;padding:2px 0 2px 14px}
.tree ul li::before{content:"";position:absolute;left:-4px;top:0;bottom:50%;width:14px;border-left:1px solid var(--border);border-bottom:1px solid var(--border)}
.tree .dir{font-weight:600}
.tag{display:inline-block;font-size:11px;font-weight:700;border-radius:4px;padding:0 6px;background:var(--accent-soft);color:var(--accent);margin-right:4px}
.callout{border-left:4px solid var(--accent);background:var(--accent-soft);border-radius:6px;padding:10px 14px;margin:10px 0}
.callout.warn{border-color:var(--blocked);background:var(--blocked-soft)}
.callout.danger{border-color:var(--fail);background:var(--fail-soft)}
.callout.ok{border-color:var(--pass);background:var(--pass-soft)}
.filters{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.filters button.active{background:var(--accent);border-color:var(--accent);color:#fff}
.shots{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px}
.shots figure{margin:0;border:1px solid var(--border);border-radius:8px;overflow:hidden;background:var(--surface-2)}
.shots img,img.zoomable{width:100%;display:block;cursor:zoom-in}
.shots figcaption{font-size:12px;padding:4px 8px;color:var(--muted)}
.lightbox{position:fixed;inset:0;background:rgba(0,0,0,.85);display:grid;place-items:center;z-index:50;cursor:zoom-out}
.lightbox img{max-width:94vw;max-height:94vh}
details.fulltext{margin-top:18px;border-top:1px dashed var(--border);padding-top:10px}
details.fulltext>summary{cursor:pointer;color:var(--muted);font-size:14px;font-weight:600}
.doc{padding-top:6px}
.doc h1{font-size:22px}.doc h2{font-size:18px;margin-top:24px}.doc h3{font-size:16px}
.doc pre{background:var(--surface-2);border:1px solid var(--border);border-radius:8px;padding:12px;overflow:auto;position:relative}
.doc pre .copy{position:absolute;top:6px;right:6px;font-size:12px;padding:1px 8px}
.doc :not(pre)>code{background:var(--surface-2);padding:1px 5px;border-radius:4px}
.doc blockquote{margin:10px 0;padding:4px 14px;border-left:4px solid var(--border);color:var(--muted)}
.doc li input[type=checkbox]{margin-right:6px}
.hidden{display:none!important}
.now-box{border:2px solid var(--run);background:var(--run-soft);border-radius:var(--radius);padding:14px 18px;margin:12px 0}
.now-box[data-status=fail],.now-box[data-status=stop]{border-color:var(--fail);background:var(--fail-soft)}
.now-box[data-status=blocked]{border-color:var(--blocked);background:var(--blocked-soft)}
.now-box[data-status=done]{border-color:var(--pass);background:var(--pass-soft)}
.now-label{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.now-title{font-size:20px;font-weight:700;margin:2px 0 6px}
.now-box .track{margin:10px 0 4px;background:var(--surface)}
.now-box small{color:var(--muted)}
.progress{display:flex;list-style:none;margin:16px 0;padding:0;counter-reset:st}
.progress li{flex:1 1 0;min-width:0;position:relative;text-align:center;padding:44px 4px 0;font-size:14px}
.progress li::before{counter-increment:st;content:counter(st);position:absolute;top:0;left:50%;transform:translateX(-50%);width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-weight:700;background:var(--surface);border:2px solid var(--border);color:var(--muted);z-index:1}
.progress li::after{content:"";position:absolute;top:16px;left:calc(-50% + 17px);right:calc(50% + 17px);height:3px;background:var(--border)}
.progress li:first-child::after{display:none}
.progress li[data-status=done]::after,.progress li[data-status=now]::after,.progress li[data-status=fail]::after,.progress li[data-status=blocked]::after{background:var(--pass)}
.progress li[data-status=done]::before{content:"✓";background:var(--pass);border-color:var(--pass);color:#fff}
.progress li[data-status=now]::before{background:var(--run);border-color:var(--run);color:#fff;box-shadow:0 0 0 6px var(--run-soft)}
.progress li[data-status=fail]::before,.progress li[data-status=stop]::before{content:"!";background:var(--fail);border-color:var(--fail);color:#fff;box-shadow:0 0 0 6px var(--fail-soft)}
.progress li[data-status=blocked]::before{content:"!";background:var(--blocked);border-color:var(--blocked);color:#fff;box-shadow:0 0 0 6px var(--blocked-soft)}
.progress li[data-status=skip]::before{content:"–"}
.progress li b{display:block;line-height:1.3}
.progress li small{display:block;color:var(--muted);line-height:1.3}
.progress li[data-status=todo]{color:var(--muted)}
.progress li[data-status=now] b::after,.progress li[data-status=fail] b::after,.progress li[data-status=blocked] b::after,.progress li[data-status=stop] b::after{content:"You are here";display:block;font-size:11px;letter-spacing:.05em;text-transform:uppercase;color:var(--run)}
.progress li[data-status=fail] b::after,.progress li[data-status=stop] b::after{color:var(--fail)}
.progress li[data-status=blocked] b::after{color:var(--blocked)}
table.board td[data-status],table.board th.st{text-align:center;width:1%;white-space:nowrap}
table.board td[data-status]::before{font-weight:700;font-size:16px}
table.board td[data-status=done]::before{content:"✓";color:var(--pass)}
table.board td[data-status=now]::before{content:"●";color:var(--run)}
table.board td[data-status=fail]::before,table.board td[data-status=stop]::before{content:"✕";color:var(--fail)}
table.board td[data-status=blocked]::before{content:"!";color:var(--blocked)}
table.board td[data-status=todo]::before{content:"○";color:var(--muted)}
table.board td[data-status=skip]::before{content:"–";color:var(--muted)}
table.board td[data-status=now]{background:var(--run-soft)}table.board td[data-status=fail]{background:var(--fail-soft)}
.key{display:flex;flex-wrap:wrap;gap:14px;font-size:13px;color:var(--muted);margin:4px 0 0}
nav.toc a[data-status]::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:8px;background:var(--border);vertical-align:1px}
nav.toc a[data-status=done]::before{background:var(--pass)}nav.toc a[data-status=now]::before{background:var(--run);box-shadow:0 0 0 3px var(--run-soft)}nav.toc a[data-status=fail]::before,nav.toc a[data-status=stop]::before{background:var(--fail)}nav.toc a[data-status=blocked]::before{background:var(--blocked)}
.pill.now{background:var(--run-soft);color:var(--run)}.pill.todo{background:var(--skip-soft);color:var(--skip)}
.step[data-status=now]{border-top-color:var(--run);box-shadow:0 0 0 3px var(--run-soft)}
.tab-bar{display:flex;gap:2px;border-bottom:1px solid var(--border);margin:18px 0 0;overflow-x:auto}
.tab-bar button{border:0;border-bottom:3px solid transparent;border-radius:0;background:none;padding:8px 14px;font-size:14px;font-weight:600;color:var(--muted);white-space:nowrap}
.tab-bar button:hover{color:var(--text)}
.tab-bar button.active{color:var(--text);border-bottom-color:var(--accent)}
.tab-bar button[data-status]::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:7px;background:var(--border);vertical-align:1px}
.tab-bar button[data-status=done]::before{background:var(--pass)}.tab-bar button[data-status=now]::before{background:var(--run)}.tab-bar button[data-status=fail]::before,.tab-bar button[data-status=stop]::before{background:var(--fail)}.tab-bar button[data-status=blocked]::before{background:var(--blocked)}
.tab-panel{padding-top:14px}
.tab-panel>.empty{color:var(--muted);padding:18px 0}
.progress.mini{margin:10px 0 4px}
.progress.mini li{padding-top:32px;font-size:13px}
.progress.mini li::before{width:24px;height:24px;font-size:12px}
.progress.mini li::after{top:11px;left:calc(-50% + 12px);right:calc(50% + 12px)}
.progress.mini li[data-status=now]::before,.progress.mini li[data-status=fail]::before,.progress.mini li[data-status=blocked]::before{box-shadow:0 0 0 4px var(--run-soft)}
@media print{.tab-panel.hidden{display:block!important}.tab-bar{display:none}}
@media (max-width:640px){.progress{flex-direction:column;gap:12px}.progress li{text-align:left;padding:4px 0 0 48px;min-height:36px}.progress li::before{left:0;transform:none}.progress li::after{display:none}}
.diagram{position:relative;margin:12px 0;border:1px solid var(--border);border-radius:var(--radius);background:var(--surface);padding:14px;overflow-x:auto}
.diagram>.cap{margin:0 0 6px;color:var(--muted);font-size:13px;padding-right:70px}
.diagram>.zoom{position:absolute;top:8px;right:8px;font-size:12px;padding:1px 8px}
svg.dg{display:block;width:100%;height:auto;font:13px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;overflow:visible}
@media (max-width:860px){.diagram svg.dg{min-width:560px}}
svg.dg text{fill:var(--text);text-anchor:middle;font-weight:600}
svg.dg text.l{text-anchor:start;font-weight:400}
svg.dg text.sm{fill:var(--muted);font-size:11px;font-weight:400}
svg.dg text.el{fill:var(--muted);font-size:11px;font-weight:600;paint-order:stroke;stroke:var(--surface);stroke-width:4px}
svg.dg text.gl{text-anchor:start;fill:var(--muted);font-size:11px;font-weight:700;letter-spacing:.05em}
svg.dg .n rect,svg.dg .n polygon,svg.dg .n circle{fill:var(--surface);stroke:var(--border);stroke-width:1.5}
svg.dg .n.done rect,svg.dg .n.done polygon,svg.dg .n.done circle{fill:var(--pass-soft);stroke:var(--pass)}
svg.dg .n.now rect,svg.dg .n.now polygon,svg.dg .n.now circle{fill:var(--run-soft);stroke:var(--run);stroke-width:3}
svg.dg .n.fail rect,svg.dg .n.fail polygon,svg.dg .n.fail circle{fill:var(--fail-soft);stroke:var(--fail);stroke-width:3}
svg.dg .n.blocked rect,svg.dg .n.blocked polygon,svg.dg .n.blocked circle{fill:var(--blocked-soft);stroke:var(--blocked)}
svg.dg .n.todo rect,svg.dg .n.todo polygon,svg.dg .n.todo circle,svg.dg .n.skip rect{fill:var(--skip-soft);stroke:var(--skip);stroke-dasharray:4 3}
svg.dg .n.root rect{fill:var(--accent-soft);stroke:var(--accent);stroke-width:2}
svg.dg .n.dec polygon{fill:var(--surface-2)}
svg.dg .edge{fill:none;stroke:var(--muted);stroke-width:1.5;marker-end:url(#arr)}
svg.dg .edge.dash{stroke-dasharray:6 4}
svg.dg .edge.plain{marker-end:none}
svg.dg .edge.fail{stroke:var(--fail)}
svg.dg .grp{fill:var(--surface-2);stroke:var(--border);stroke-dasharray:4 3}
svg.dg .life{stroke:var(--border);stroke-width:1.5;stroke-dasharray:4 4}
svg.dg .tl{stroke:var(--border);stroke-width:3}
svg.dg .start{fill:var(--text);stroke:none}
svg.dg .end{fill:none;stroke:var(--text);stroke-width:2}
svg.dg .ebox{fill:var(--surface);stroke:var(--border);stroke-width:1.5}
svg.dg .eh{fill:var(--accent-soft);stroke:var(--accent)}
#arr path{fill:var(--muted)}
.lightbox .svgbox{background:var(--surface);border-radius:8px;padding:16px;max-width:96vw;max-height:94vh;overflow:auto;cursor:default}
.lightbox .svgbox svg{width:min(1600px,90vw);max-width:none!important;height:auto}
@media (max-width:860px){.layout{grid-template-columns:1fr;padding:16px}nav.toc{position:static;max-height:none;display:flex;overflow-x:auto;gap:4px}nav.toc a{white-space:nowrap}nav.toc .tools{margin:0}section.block{padding:16px}.node{width:200px}}
@media print{nav.toc{display:none}.layout{display:block}details.fulltext{display:block}section.block{break-inside:avoid-page}}
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><marker id="arr" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z"/></marker></defs></svg>
<div class="layout">
<nav class="toc">
  <!-- one link per section: <a href="#overview">Overview</a> -->
  <div class="tools"><button id="theme-toggle" title="Light / dark">◐</button><button data-expand-all>Expand all</button></div>
</nav>
<main>
  <header class="hero">
    <div class="eyebrow">{plugin} run · {yyyy-mm-dd}</div>
    <h1>{Run name}</h1>
    <div class="chips"><!-- status pill, ticket, PR, branch, environment chips --></div>
    <p class="sub">Built from the files in this folder on {date and time}. Ask Claude to refresh the run view after a change.</p>
  </header>
  <!-- sections go here -->
</main>
</div>
<script>
(function(){
var root=document.documentElement;
function getK(k){try{return localStorage.getItem(k)}catch(e){return null}}
function setK(k,v){try{localStorage.setItem(k,v)}catch(e){}}
var saved=getK('run-view-theme');if(saved)root.setAttribute('data-theme',saved);
var tb=document.getElementById('theme-toggle');
if(tb)tb.addEventListener('click',function(){var cur=root.getAttribute('data-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');var n=cur==='dark'?'light':'dark';root.setAttribute('data-theme',n);setK('run-view-theme',n)});
var NS='http://www.w3.org/2000/svg';
function center(el,g,gb){var r=el.getBoundingClientRect();return{l:r.left-gb.left+g.scrollLeft,r:r.right-gb.left+g.scrollLeft,t:r.top-gb.top+g.scrollTop,b:r.bottom-gb.top+g.scrollTop}}
function drawGraph(g){
  var svg=g.querySelector(':scope>svg.edges');
  if(!svg){svg=document.createElementNS(NS,'svg');svg.setAttribute('class','edges');g.insertBefore(svg,g.firstChild)}
  svg.innerHTML='<defs><marker id="arw" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z"/></marker></defs>';
  svg.setAttribute('width',g.scrollWidth);svg.setAttribute('height',g.scrollHeight);
  if(!g.offsetParent)return;
  var gb=g.getBoundingClientRect(),vert=g.classList.contains('vertical');
  g.querySelectorAll('[data-deps]').forEach(function(n){
    n.getAttribute('data-deps').split(/\s+/).forEach(function(id){
      if(!id)return;var d=g.querySelector('[data-node="'+id+'"]');if(!d||!d.offsetParent)return;
      var a=center(d,g,gb),b=center(n,g,gb),p;
      if(!vert&&a.r<=b.l){var x1=a.r,y1=(a.t+a.b)/2,x2=b.l,y2=(b.t+b.b)/2,k=Math.max(24,(x2-x1)/2);p='M'+x1+','+y1+' C'+(x1+k)+','+y1+' '+(x2-k)+','+y2+' '+x2+','+y2}
      else{var up=a.t>b.b,sx=(a.l+a.r)/2,sy=up?a.t:a.b,ex=(b.l+b.r)/2,ey=up?b.b:b.t,m=(sy+ey)/2;p='M'+sx+','+sy+' C'+sx+','+m+' '+ex+','+m+' '+ex+','+ey}
      var path=document.createElementNS(NS,'path');path.setAttribute('d',p);path.setAttribute('marker-end','url(#arw)');path.dataset.from=id;path.dataset.to=n.getAttribute('data-node')||'';svg.appendChild(path);
    });
  });
}
function drawAll(){document.querySelectorAll('.graph').forEach(drawGraph)}
window.addEventListener('load',drawAll);window.addEventListener('resize',drawAll);
document.addEventListener('toggle',function(){requestAnimationFrame(drawAll)},true);
document.querySelectorAll('.graph').forEach(function(g){
  g.addEventListener('scroll',function(){drawGraph(g)});
  g.addEventListener('click',function(e){
    var n=e.target.closest('[data-node]');
    if(!n||g.classList.contains('focusing')&&n.classList.contains('focus')){g.classList.remove('focusing');g.querySelectorAll('.rel,.focus').forEach(function(x){x.classList.remove('rel','focus')});return}
    g.querySelectorAll('.rel,.focus').forEach(function(x){x.classList.remove('rel','focus')});
    var id=n.getAttribute('data-node');g.classList.add('focusing');n.classList.add('focus','rel');
    g.querySelectorAll('svg.edges path').forEach(function(p){if(p.dataset.from===id||p.dataset.to===id){p.classList.add('rel');var o=g.querySelector('[data-node="'+(p.dataset.from===id?p.dataset.to:p.dataset.from)+'"]');if(o)o.classList.add('rel')}});
  });
});
document.querySelectorAll('[data-filter-scope]').forEach(function(scope){
  scope.querySelectorAll('.filters button').forEach(function(btn){
    btn.addEventListener('click',function(){
      scope.querySelectorAll('.filters button').forEach(function(b){b.classList.toggle('active',b===btn)});
      var f=btn.getAttribute('data-filter');
      scope.querySelectorAll('[data-status]:not(button)').forEach(function(el){el.classList.toggle('hidden',f!=='all'&&el.getAttribute('data-status')!==f)});
      drawAll();
    });
  });
});
document.querySelectorAll('table.sortable').forEach(function(t){
  t.querySelectorAll('th').forEach(function(th,i){
    var asc=true;th.addEventListener('click',function(){
      var body=t.tBodies[0];if(!body)return;var rows=[].slice.call(body.rows);
      rows.sort(function(x,y){var a=(x.cells[i]||{}).textContent||'',b=(y.cells[i]||{}).textContent||'',na=parseFloat(a),nb=parseFloat(b);var r=(!isNaN(na)&&!isNaN(nb))?na-nb:a.localeCompare(b,undefined,{numeric:true});return asc?r:-r});
      asc=!asc;rows.forEach(function(r){body.appendChild(r)});
    });
  });
});
document.querySelectorAll('.doc pre').forEach(function(pre){
  var b=document.createElement('button');b.className='copy';b.textContent='Copy';
  b.addEventListener('click',function(){var txt=pre.querySelector('code')?pre.querySelector('code').textContent:pre.textContent;try{navigator.clipboard.writeText(txt);b.textContent='Copied'}catch(e){b.textContent='Copy failed'}setTimeout(function(){b.textContent='Copy'},1200)});
  pre.appendChild(b);
});
document.addEventListener('click',function(e){
  var img=e.target.closest('.shots img,img.zoomable');if(!img)return;
  var box=document.createElement('div');box.className='lightbox';var big=document.createElement('img');big.src=img.src;big.alt=img.alt;box.appendChild(big);
  box.addEventListener('click',function(){box.remove()});document.body.appendChild(box);
});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){var lb=document.querySelector('.lightbox');if(lb)lb.remove()}});
var ex=document.querySelector('[data-expand-all]');
if(ex)ex.addEventListener('click',function(){var all=document.querySelectorAll('details');var open=[].some.call(all,function(d){return !d.open});all.forEach(function(d){d.open=open});ex.textContent=open?'Collapse all':'Expand all'});
var links=document.querySelectorAll('nav.toc a[href^="#"]');
if('IntersectionObserver' in window&&links.length){
  var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){links.forEach(function(a){a.classList.toggle('active',a.getAttribute('href')==='#'+en.target.id)})}})},{rootMargin:'0px 0px -70% 0px'});
  document.querySelectorAll('main section[id]').forEach(function(s){io.observe(s)});
}
document.querySelectorAll('.diagram').forEach(function(d){
  if(d.querySelector(':scope>.zoom'))return;
  var b=document.createElement('button');b.className='zoom';b.textContent='⤢ Zoom';d.insertBefore(b,d.firstChild);
});
document.addEventListener('click',function(e){
  var z=e.target.closest('.diagram>.zoom');if(!z)return;
  var svg=z.parentNode.querySelector('svg');if(!svg)return;
  var box=document.createElement('div');box.className='lightbox';var inner=document.createElement('div');inner.className='svgbox';
  var c=svg.cloneNode(true);c.removeAttribute('style');c.removeAttribute('width');inner.appendChild(c);box.appendChild(inner);
  box.addEventListener('click',function(ev){if(ev.target===box)box.remove()});document.body.appendChild(box);
});
document.querySelectorAll('.tabs').forEach(function(t){
  var btns=[].slice.call(t.querySelectorAll(':scope>.tab-bar>button')),panels=[].slice.call(t.querySelectorAll(':scope>.tab-panel'));
  function show(i){btns.forEach(function(b,j){b.classList.toggle('active',i===j)});panels.forEach(function(p,j){p.classList.toggle('hidden',i!==j)});requestAnimationFrame(drawAll)}
  t._show=function(panel){var i=panels.indexOf(panel);if(i>=0)show(i)};
  btns.forEach(function(b,i){b.addEventListener('click',function(){show(i)})});
  var start=btns.findIndex(function(b){return b.classList.contains('active')});show(start<0?0:start);
});
function openHash(){
  var id=decodeURIComponent(location.hash.slice(1));if(!id)return;var el=document.getElementById(id);if(!el)return;
  var p=el.closest('.tab-panel');while(p){var t=p.parentNode;if(t._show)t._show(p);p=t.closest('.tab-panel')}
  requestAnimationFrame(function(){el.scrollIntoView()});
}
window.addEventListener('hashchange',openHash);openHash();
})();
</script>
</body>
</html>
```

## Components

Put each part of the run in its own section. Every section has an `id` and a link in `nav.toc`:

```html
<section class="block" id="stories">
  <h2>Stories</h2>
  <p class="sub">From <a href="overview.md">overview.md</a> · 4 stories · 21 points</p>
  <!-- diagrams first -->
  <details class="fulltext"><summary>Full text of overview.md</summary><div class="doc"><!-- the whole doc as HTML --></div></details>
</section>
```

### Where the run is (always first)

The first thing in the Overview. It answers three questions at a glance: where did the run stop, what is done, what is not done yet.

```html
<div class="now-box" data-status="fail">
  <div class="now-label">Stopped at</div>
  <div class="now-title">Verify S1 — 1 test fails</div>
  <div><b>Next:</b> decide on a fix round for TC-03.</div>
  <div class="track"><span class="pass" style="width:60%"></span></div>
  <small>3 of 5 stages done</small>
</div>
<ol class="progress">
  <li data-status="done"><b>Plan</b><small>2 stories</small></li>
  <li data-status="done"><b>Build S1</b><small>plan-s1.md</small></li>
  <li data-status="fail"><b>Verify S1</b><small>3 pass · 1 fail</small></li>
  <li data-status="todo"><b>Commit</b><small>not started</small></li>
  <li data-status="todo"><b>Ship</b><small>not started</small></li>
</ol>
```

- `now-box` `data-status`: `now` (a stage is running or waits for the user), `fail` / `blocked` / `stop` (the run stopped on a problem), `done` (the whole run is finished; then the label is "Finished").
- In `.progress`, the stage where the run is gets `now`, `fail`, `blocked` or `stop`: it shows **You are here**. Done stages get a check, later stages stay grey (`todo`), skipped stages get `skip`.

**Progress board.** When the work has several items (stories, test areas), add one row per item and one column per stage, so the user sees what is done for each:

```html
<div class="table-wrap"><table class="board">
  <thead><tr><th>Story</th><th class="st">Plan</th><th class="st">Build</th><th class="st">Verify</th><th class="st">Commit</th><th class="st">Ship</th></tr></thead>
  <tbody>
    <tr><td><a href="#s1">S1 Export as PDF</a></td><td data-status="done"></td><td data-status="done"></td><td data-status="fail"></td><td data-status="todo"></td><td data-status="todo"></td></tr>
    <tr><td><a href="#s2">S2 Email the PDF</a></td><td data-status="done"></td><td data-status="todo"></td><td data-status="todo"></td><td data-status="todo"></td><td data-status="todo"></td></tr>
  </tbody>
</table></div>
<p class="key"><span>✓ done</span><span>● in progress</span><span>✕ failed</span><span>! blocked</span><span>○ not started</span><span>– skipped</span></p>
```

**Status everywhere.** Give every nav link a `data-status` (it shows a colored dot), and put a status pill in every section title: `<h2>S2 · Email the PDF <span class="pill todo">Not started</span></h2>`. Pills: `done` "Done", `now` "In progress", `fail` "Failed", `blocked` "Blocked", `todo` "Not started". A part that has no file yet still gets a short section with the `todo` pill, so the page shows what is missing.

### Story section with tabs

One section per story (or per area in a QA run). It starts with a mini progress line for that story, then one tab per stage, in stage order. Give each panel an `id`, so a link like `#s1-verify` opens that tab. Put `class="active"` on the tab of the stage where the story is. A tab with no file yet stays in the bar with a grey dot and an empty note.

```html
<section class="block" id="s1">
  <h2>S1 · Export as PDF <span class="pill fail">Verify failed</span></h2>
  <p class="sub">5 points · PROJ-211 · depends on nothing</p>
  <ol class="progress mini">
    <li data-status="done"><b>Story</b></li><li data-status="done"><b>Build</b></li><li data-status="fail"><b>Verify</b></li><li data-status="todo"><b>Ship</b></li>
  </ol>
  <div class="tabs">
    <div class="tab-bar"><button data-status="done">Story</button><button data-status="done">Build</button><button data-status="fail" class="active">Verify</button><button data-status="todo">Ship</button></div>
    <div class="tab-panel" id="s1-story"><!-- user story, acceptance criteria, task diagram, full text --></div>
    <div class="tab-panel" id="s1-build"><!-- plan-s1.md --></div>
    <div class="tab-panel" id="s1-verify"><!-- verify-plan-s1.md + verify-report-s1.md --></div>
    <div class="tab-panel" id="s1-ship"><p class="empty">Not started.</p></div>
  </div>
</section>
```

### Stat tiles

```html
<div class="stats">
  <div class="stat"><b>12</b><span>Test cases</span></div>
  <div class="stat pass"><b>9</b><span>Pass</span></div>
  <div class="stat fail"><b>2</b><span>Fail</span></div>
  <div class="stat blocked"><b>1</b><span>Blocked</span></div>
</div>
```

### Stage flow (left to right, arrows by CSS)

```html
<div class="flow">
  <div class="step" data-status="done"><b>Plan</b><small>4 stories · 21 pts</small></div>
  <div class="step" data-status="run"><b>Build</b><small>S1 in review</small></div>
  <div class="step" data-status="todo"><b>Verify</b><small>not started</small></div>
</div>
```

### Graph (dependencies, mind map, delivery map)

Columns go left to right. Put a node in the column after the last node it depends on. Use `class="graph vertical"` to go top to bottom, with each `.col` as a row. Clicking a node lights up its links.

```html
<div class="graph">
  <div class="col"><h4>Start</h4>
    <div class="node" data-node="s1" data-status="done"><b>S1 · Create assessment</b><small>5 pts · PROJ-101</small></div>
  </div>
  <div class="col"><h4>Then</h4>
    <div class="node" data-node="s2" data-deps="s1" data-status="todo"><b>S2 · See team results</b><small>3 pts · blocked by S1</small></div>
  </div>
</div>
```

For a mind map, put one `.node.center` in the first column, branches in the second column with `data-deps="<center id>"`, and leaves in the third column.

### Lanes (tasks or cases grouped by layer, driver or tag)

```html
<div class="lanes">
  <div class="lane"><h4>API <span class="pill">3</span></h4>
    <div class="node" data-status="done"><b>S1.2 Add POST /assessments</b><small>Done when: returns 201</small></div>
  </div>
</div>
```

### Donut and bars

`--a` / `--b` / `--c` are the Pass / Fail / Blocked percentages. The rest of the ring shows as skipped.

```html
<div class="donut-wrap">
  <div class="donut" style="--a:75;--b:17;--c:8" data-label="75% pass"></div>
  <div class="legend"><span><i class="pass"></i>Pass 9</span><span><i class="fail"></i>Fail 2</span><span><i class="blocked"></i>Blocked 1</span></div>
</div>
<div class="bars">
  <div class="bar"><span>browser</span><div class="track"><span class="pass" style="width:70%"></span><span class="fail" style="width:20%"></span><span class="blocked" style="width:10%"></span></div><span>10</span></div>
</div>
```

### Coverage matrix

Rows are requirements or acceptance criteria. Columns are test cases. Mark a row with no test as `class="gap"`.

```html
<div class="table-wrap"><table class="matrix">
  <thead><tr><th>Acceptance criteria</th><th>TC-01</th><th>TC-02</th></tr></thead>
  <tbody>
    <tr><td>AC1 Save a draft</td><td class="hit">●</td><td></td></tr>
    <tr class="gap"><td>AC3 Export PDF</td><td class="miss"></td><td class="miss"></td></tr>
  </tbody>
</table></div>
```

### Filterable cards and tables

Everything with `data-status` inside the scope is filtered by the buttons.

```html
<div data-filter-scope>
  <div class="filters"><button class="active" data-filter="all">All 12</button><button data-filter="fail">Fail 2</button><button data-filter="blocked">Blocked 1</button></div>
  <div class="cards">
    <div class="card" data-status="fail"><h4>TC-04 · Wrong total <span class="pill fail">Fail</span></h4>
      <dl><dt>Expected</dt><dd>…</dd><dt>Actual</dt><dd>…</dd></dl>
      <img class="zoomable" src="evidence/browser/TC-04-fail.png" alt="TC-04 evidence">
    </div>
  </div>
</div>
```

Tables: `<table class="sortable">` sorts by a header click. Rows with `data-status` are filtered like cards.

### SVG diagrams (for the hard parts)

Draw an inline SVG when the content has **structure that is hard to follow as text**: a flow with branches, calls between systems, states, data models, dependencies, an idea tree. Use the kit charts above for **numbers** (stat tiles, donut, bars, matrix).

You write the SVG yourself. The page loads nothing from outside, so it always works offline. The skeleton has the arrow head (`#arr`) and the CSS for every class below, in light and dark mode. The script adds a **Zoom** button to every `.diagram`.

**Pick the diagram:**

| Content in the docs | Diagram |
|---|---|
| Steps with decisions, a user journey, a business rule with branches, the pipeline with its fix loop, story or task dependencies | Flowchart |
| Tasks or cases grouped by layer, driver or module, with links | Flowchart with groups |
| Calls between user, frontend, API, services, database, third parties | Sequence diagram |
| Status of an entity (order, refund, ticket, story) and what moves it | State diagram |
| Tables, fields and relations | ER diagram |
| A topic split into areas and details (brainstorming, scope, review by file) | Mind map |
| Events or rounds over time (fix rounds, retries) | Timeline |

#### Common rules

- Root element: `<svg class="dg" viewBox="0 0 W H" role="img" aria-label="one sentence that says what the diagram shows">`. No `width` or `height` attributes: CSS sizes it.
- Put it in `<figure class="diagram"><p class="cap">What it shows, from which file</p> … </figure>`.
- **Compute every coordinate from the grid formulas below.** Do not place things by eye.
- Draw edges first, then nodes, so nodes sit on top.
- Text is centered by default. Add `class="l"` to a `<text>` for left-aligned text.
- **Text fits the box:** at most 24 characters per line in a node, at most 2 lines (title, then a `class="sm"` line). Shorten a long label in the node; the full text stays in the doc below.
- Escape `<`, `>` and `&` in text (`&lt;` `&gt;` `&amp;`).
- Status classes on a node group `<g class="n …">`: `done`, `now`, `fail`, `blocked`, `todo`, `skip`, plus `root` for a center node and `dec` for a decision. The node where the run is gets `now` (or `fail` when it stopped on a failure) and its label starts with `▶ `.
- Every node and arrow must come from the docs. Never add steps, calls or states that the docs do not say.
- At most about 20 nodes in one diagram. Split a bigger one.
- **At most 4 columns** (`viewBox` width ≤ 948), or the text gets too small on a laptop. A longer chain goes top to bottom, or wraps to a new row.

#### Flowchart grid

- Node box: 180 × 52, `rx="8"`. Column `c`, row `r`: `x = 24 + 240·c`, `y = 24 + 84·r`. With groups, use `y = 44 + 110·r` instead.
- Center: `cx = x + 90`, `cy = y + 26`. Text: one line at `y + 31`; two lines at `y + 22` and `y + 38` (second line `class="sm"`).
- Column of a node = its longest chain of "depends on" from a start node (starts are column 0). Rows: the order inside the column, top to bottom.
- `viewBox` = `0 0 (48 + 240·(cols−1) + 180) (48 + 84·(rows−1) + 52)`. Add 50 to the height for a back loop, 20 for groups.
- **Edge, same row:** `M (x1+180) cy1 L x2 cy2`. **Edge, other row:** `M (x1+180) cy1 C (x1+210) cy1 (x2−30) cy2 x2 cy2`. Edges always end exactly on the box edge; the arrow head sits there.
- **Back loop** (fix round, retry): from the bottom of the later node to the bottom of the earlier one: `M cx1 (y1+52) C cx1 (y1+102) cx2 (y2+102) cx2 (y2+52)`, `class="edge dash"`, with an edge label at `x = (cx1+cx2)/2`, `y = y1 + 104`.
- **Edge label:** `<text class="el" x="mid x" y="mid y − 6">yes</text>`.
- **Decision:** `<g class="n dec"><polygon points="cx,y (x+180),cy cx,(y+52) x,cy"/>…</g>`.
- **Group:** `<rect class="grp" x="minX−14" y="minY−30" width="…+28" height="…+44" rx="10"/><text class="gl" x="minX−4" y="minY−12">BE</text>` around the nodes of the group.
- Top-to-bottom version: swap the roles: `x = 24 + 220·r`, `y = 24 + 100·c`, edges from the bottom center to the top center.

```html
<figure class="diagram">
  <p class="cap">Pipeline, from pipeline.md › Stages</p>
  <svg class="dg" viewBox="0 0 708 150" role="img" aria-label="Pipeline: plan and build done, verify failed, one fix round back to build">
    <path class="edge" d="M204 50 L264 50"/>
    <path class="edge" d="M444 50 L504 50"/>
    <path class="edge dash" d="M594 76 C594 126 354 126 354 76"/>
    <text class="el" x="474" y="128">fix round</text>
    <g class="n done"><rect x="24" y="24" width="180" height="52" rx="8"/><text x="114" y="46">Plan</text><text class="sm" x="114" y="62">2 stories · 8 pts</text></g>
    <g class="n done"><rect x="264" y="24" width="180" height="52" rx="8"/><text x="354" y="46">Build S1</text><text class="sm" x="354" y="62">plan-s1.md</text></g>
    <g class="n fail"><rect x="504" y="24" width="180" height="52" rx="8"/><text x="594" y="46">▶ Verify S1</text><text class="sm" x="594" y="62">3 pass · 1 fail</text></g>
  </svg>
</figure>
```

#### Sequence diagram

- Participant `i`: header box `x = 20 + 170·i`, `y = 10`, 140 × 36, `rx="6"`, class `n`. Center `cx = 90 + 170·i`.
- Lifeline: `<line class="life" x1="cx" y1="46" x2="cx" y2="H − 10"/>`.
- Message `k` (from 0): `y = 80 + 40·k`. `<path class="edge" d="M cxFrom y L cxTo y"/>`, label `<text class="el" x="(cxFrom+cxTo)/2" y="y − 6">`. A reply gets `class="edge dash"`. A call to itself: `M cx y h 36 v 16 h −36`.
- `viewBox` = `0 0 (20 + 170·n) (80 + 40·messages + 20)`.

#### State diagram

- Same grid as the flowchart. States are pills: `rx="26"`.
- Start: `<circle class="start" cx="…" cy="…" r="7"/>` in its own cell. End: `<circle class="end" r="9"/>` with `<circle class="start" r="4"/>` at the same center.
- The label on each edge says what moves the state.

#### ER diagram

- Entity `i` at column `c`, row `r`: `x = 24 + 280·c`, `y = 24 + 200·r`, width 200. Header: `<rect class="eh" … height="28"/>` with the name at `y + 19`. Field `j`: `<text class="l" x="x + 10" y="y + 46 + 20·j">id · int · PK</text>`. Box height = `36 + 20·fields`, `<rect class="ebox" … rx="6"/>` drawn first.
- Relation: `<path class="edge plain" d="M (x1+200) (y1+14) L x2 (y2+14)"/>` with a label like `1 → many · has` at the middle.

#### Mind map

- Left to right tree on the flowchart grid: the root in column 0 (`class="n root"`), branches in column 1, leaves in column 2. Leaves get rows 0, 1, 2, … in order; a parent's row is the average of its children's rows. Edges as in the flowchart (other row).
- Leaves may be smaller: 180 × 40 (text at `y + 25`).

#### Timeline

- Line: `<line class="tl" x1="30" y1="60" x2="W − 30" y2="60"/>`. Event `i`: `x = 70 + 170·i`, `<g class="n done"><circle cx="x" cy="60" r="8"/></g>`, date `<text class="sm" x="x" y="40">`, label `<text x="x" y="88">` (2 lines max, 20 characters each, second at `y = 104`).
- `viewBox` = `0 0 (100 + 170·(events−1) + 40) 120`.

### Other parts

- **Checklist:** `<ul class="checks"><li data-status="done">…</li></ul>`. Use it for acceptance criteria and open questions.
- **Timeline:** `<ol class="timeline"><li data-status="done"><b>…</b><br><small>…</small></li></ol>`. Use it for events with dates, and for steps in order.
- **File tree:** `<ul class="tree"><li><span class="dir">src/api/</span><ul><li>orders.ts <span class="tag">changed</span></li></ul></li></ul>`.
- **Callout:** `<div class="callout warn">…</div>`, with `ok`, `warn` or `danger`. Use it for risks, blockers and open questions.
- **Evidence gallery:** `<div class="shots"><figure><img src="evidence/browser/x.png" alt="…"><figcaption>x.png</figcaption></figure></div>`.
- **Tag:** `<span class="tag">BE</span>`.

## Full text (`.doc`)

Convert the whole doc to plain HTML. Keep every heading, list, table, code block and link. Do not shorten, merge or reword anything. Use only plain tags (`h1`–`h4`, `p`, `ul`, `ol`, `li`, `table`, `pre><code`, `blockquote`, `a`, `strong`, `em`, `code`), with no classes. A task item `- [x] …` becomes `<li><input type="checkbox" checked disabled> …</li>`. A link to another doc in the run goes to that doc's section (`#stories`). Other links stay as they are.
