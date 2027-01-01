# Writing a custom scene

Use a custom scene when none of the built-in types (see `SCENES.md` in the studio) can show the
idea well — e.g. a packet travelling across a network, a sorting algorithm swapping bars, a
request/response sequence. A good explainer usually has 1–2 custom scenes and the rest built-in;
custom scenes are what make a video feel original rather than templated.

## Where it goes
```
src/custom/<slug>/<Name>.tsx      ← the component
src/custom/index.ts               ← add: import { Name } from "./<slug>/<Name>"; and put Name in customScenes
```
In script.json: `{ "id": "s04", "type": "custom", "narration": "...", "visual": { "component": "Name", ...your props } }`

## Skeleton
```tsx
import { interpolate, useCurrentFrame } from "remotion";
import { SceneShell } from "../../shared/components/SceneShell";
import { useCue } from "../../shared/lib/anim";
import { useLayout, useTheme } from "../../shared/theme";

type Props = { visual: { heading?: string; hops: { label: string; cue: string }[] } };

export const PacketJourney: React.FC<Props> = ({ visual }) => {
  const t = useTheme();             // colors + fonts
  const L = useLayout();            // L.vertical, L.unit (1% of short side), safe area: L.padX, L.padTop, L.padBottom, L.contentW
  const frame = useCurrentFrame();  // frame inside THIS scene (starts at 0)
  // when the narration says each hop's keyword (falls back to an even spread if not found)
  const cues = visual.hops.map((h, i) => useCue(h.cue, (i + 1) / (visual.hops.length + 1)));
  return (
    <SceneShell heading={visual.heading}>
      <div style={{ display: "flex", flexDirection: L.vertical ? "column" : "row", gap: L.unit * 3 }}>
        {visual.hops.map((h, i) => {
          const o = interpolate(frame, [cues[i], cues[i] + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return <div key={i} style={{ opacity: o, fontSize: L.unit * 5, color: t.fg }}>{h.label}</div>;
        })}
      </div>
    </SceneShell>
  );
};
```

## Margins: always from useLayout()
Phones are taller than 9:16, so they zoom the vertical video and cut up to 97 px off **each side**:
only the middle 886×1920 is seen, and the app's own bar covers the top. In 9:16 every text, box and
character stays at least 120 px from the left and right edges and starts at least 260 px down. This
counts the whole animation: zoom, shake, tilt, spring overshoot and slide-in. Only
backgrounds and full-bleed pictures may touch the edges.

`useLayout()` already knows these numbers for both formats. Simplest: put everything in `SceneShell`.
When you place things yourself (`position: "absolute"`, SVG, canvas), use:
- `L.padX` (left and right margin), `L.padTop`, `L.padBottom` (captions start there)
- `L.contentW` (width between the margins)

**Never hard-code `left`, `right`, `top` or `width` in pixels (or as `L.width * 0.9`) near the edges.**
```tsx
// ❌ WRONG: 44 px from the edge, cut off on a phone; slides in from outside and pops past its size
<div style={{ position: "absolute", left: 44, width: 992, top: 120,
  transform: `translateX(${(1 - s) * -200}px) scale(${popIn(frame, 0)})` }}>{text}</div>

// ✅ RIGHT: margins from the layout, moves up into place, never wider than the safe area
<div style={{ position: "absolute", left: L.padX, width: L.contentW, top: L.padTop,
  opacity: s, transform: `translateY(${(1 - s) * L.unit * 5}px)` }}>{text}</div>
```
- Something that grows to `1.1` or tilts must be smaller at rest: `maxWidth: L.contentW / 1.1`.
- Things at a computed point (labels on a map, a moving packet): clamp the centre,
  `Math.max(L.padX + w / 2, Math.min(L.width - L.padX - w / 2, x))`.
- Too narrow for the text? Let it wrap or stack the parts first; shrink the font last.
- In 9:16, TikTok's buttons sit on the right side of the lower half: keep key words out of there
  (captions already avoid it).

## Timing: sync to the voice, not to the clock
The voice decides when things should appear. `useCue("root")` returns the frame (within the scene)
at which the narration says "root", estimated from the caption timings — so make the visual land on
that word. Put the cue words in `visual` (as above) so script and animation stay linked. Other helpers
in `src/shared/lib/anim.ts`: `useSceneConfig()` (like Remotion's `useVideoConfig()`, but its
`durationInFrames` is this scene's length — inside a scene `useVideoConfig()` reports the whole video,
so always use `useSceneConfig()`), `useStagger(n)` (even spread — fine for lists the voice reads in order),
`useEnter(delay)` (spring 0→1), `useExit()` (fade at the end), `useMotion(build)`, `useGsap(build)`,
`fitSize(text, base, chars)`.
Check the `-mid` still: what's on screen should match what the voice is saying at that moment.

## Rules (why they matter)
Remotion renders each frame independently, possibly out of order and in parallel tabs. Anything
that depends on wall-clock time or hidden state produces flicker or different output per render.

- **Derive everything from `frame`.** Use `interpolate`, `spring`, `useMotion` or `useGsap` (both
  pause the animation and set it to `frame / fps`). No CSS transitions/animations, no `setTimeout`, no
  `requestAnimationFrame`, no GSAP running on its own ticker, and no Motion React API (`<motion.div>`,
  `AnimatePresence`, `whileInView`, `useAnimate`): those run on the browser clock and flicker in renders.
- **No `Math.random()`** — use `random("seed")` from `remotion` or a fixed list.
- **Size with `L.unit`**, not pixels, so the scene works at 1080×1920 and 1920×1080. Check
  `L.vertical` to change layout direction. Stay inside `SceneShell`, or take every margin from
  `useLayout()` (see Margins above), so nothing is cut on phones or collides with captions.
- **Pace to the narration** with `useCue` (above). If the narration says "first… then…
  finally…", make three reveals on those words.
- **Three.js:** wrap in `<ThreeCanvas width={int} height={int}>` from `@remotion/three` — width and
  height must be integers (use `Math.round`). Animate from `frame`, not `useFrame`.
- **Images/SVG:** put files in `public/videos/<slug>/img/` and load with
  `<Img src={staticFile("videos/<slug>/img/x.svg")} />` (`Img` waits for loading; plain `<img>` may
  render blank). Inline SVG in JSX is often simplest.
- Keep text in Vietnamese with the theme font (`t.font`) so diacritics render correctly.
- **Maps of Việt Nam** must show Hoàng Sa and Trường Sa in the sea as part of Việt Nam. Import
  `VN_ISLANDS` (and `nearVietnam`) from `src/shared/lib/vnIslands` and draw every group with its label, in
  Việt Nam's colour; never draw a line or label that gives them to another country.

## Which animation tool
Pick by need, in this order, and stay consistent within a scene:

| Need | Use |
|---|---|
| One value fading, sliding or scaling in, synced to a cue | `interpolate` / `spring` (or `useEnter`) |
| Several steps or elements in sequence, keyframes, colour tweens | **`useMotion`** (Motion `animate()` sequence) |
| Text split into letters/words, SVG morphing or line drawing, long timelines with labels and nesting | **`useGsap`** (GSAP timeline; SplitText, MorphSVG and DrawSVG are free) |

## Motion example
```tsx
import { animate } from "motion";
const { fps } = useVideoConfig();
const card = useRef<HTMLDivElement>(null);
const badge = useRef<HTMLDivElement>(null);
const at = useCue("container") / fps;           // seconds into the scene, from the narration
useMotion(() => animate([
  [card.current!, { y: [L.unit * 20, 0], opacity: [0, 1] }, { duration: 0.6, ease: "easeOut" }],
  [badge.current!, { scale: [0, 1.15, 1] }, { duration: 0.5, at }],
  [badge.current!, { backgroundColor: [t.accent, t.accent2] }, { duration: 0.4, at: "+0.3" }],
]));
return (<>
  <div ref={card} style={{ opacity: 0 }} />     {/* initial style = the first keyframe */}
  <div ref={badge} style={{ transform: "scale(0)" }} />
</>);
```
Give every value its start and end as a keyframe array (`[from, to]`): there is no earlier state to
animate from in a render. `at` takes seconds, `"+0.3"`/`"-0.2"` (relative to the previous step) or a label.
`build` runs once when the scene mounts, so read `useCue` values before calling `useMotion`, not inside `build`.

## GSAP example
```tsx
const box = useRef<HTMLDivElement>(null);
useGsap((tl) => {
  tl.fromTo(box.current, { x: -L.unit * 40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, 0.2)
    .to(box.current, { rotate: 360, duration: 1 }, 1.5);
});
return <div ref={box} style={{ opacity: 0 }} />;  // initial style = GSAP "from" state
```

## Reusing the story kit
A custom scene can draw the same scenery and characters as `story` scenes:
```tsx
import { Backdrop } from "../../features/story/Backdrop";
import { Character } from "../../shared/characters/Character";
import { useSceneMeta } from "../../shared/lib/anim";   // { audio, speaker, cast } of this scene
// <Backdrop name="forest" time="night" width={L.width} height={L.height} frame={frame} groundY={L.height * 0.66} />
// <svg viewBox="0 0 200 260" width={w} height={h}><Character kind="fox" mood="angry" talk={0.5} wave={60} /></svg>
```
All `Character` props are plain numbers/strings (talk 0–1, blink 0–1, wave degrees, walk phase), so
drive them from `frame` like everything else.

## Verify
`npx tsc --noEmit` must pass, then `bash scripts/stills.sh <slug>` and **look at** the PNGs for
that scene (mid + end frames) before doing a full render. For 9:16 also open the `-phone.png` (nothing
may be cut at its sides) and `-safe.png` (everything but the background inside the green lines) versions.
