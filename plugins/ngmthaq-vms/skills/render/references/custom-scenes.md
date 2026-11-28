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
import { SceneShell } from "../../components/SceneShell";
import { useCue } from "../../lib/anim";
import { useLayout, useTheme } from "../../theme";

type Props = { visual: { heading?: string; hops: { label: string; cue: string }[] } };

export const PacketJourney: React.FC<Props> = ({ visual }) => {
  const t = useTheme();             // colors + fonts
  const L = useLayout();            // L.vertical, L.unit (1% of short side), safe-area padding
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

## Timing: sync to the voice, not to the clock
The voice decides when things should appear. `useCue("root")` returns the frame (within the scene)
at which the narration says "root", estimated from the caption timings — so make the visual land on
that word. Put the cue words in `visual` (as above) so script and animation stay linked. Other helpers
in `src/lib/anim.ts`: `useStagger(n)` (even spread — fine for lists the voice reads in order),
`useEnter(delay)` (spring 0→1), `useExit()` (fade at the end), `useGsap(build)`, `fitSize(text, base, chars)`.
Check the `-mid` still: what's on screen should match what the voice is saying at that moment.

## Rules (why they matter)
Remotion renders each frame independently, possibly out of order and in parallel tabs. Anything
that depends on wall-clock time or hidden state produces flicker or different output per render.

- **Derive everything from `frame`.** Use `interpolate`, `spring`, or `useGsap` (GSAP timeline that
  is *seeked* to `frame / fps`). No CSS transitions/animations, no `setTimeout`, no
  `requestAnimationFrame`, no GSAP running on its own ticker.
- **No `Math.random()`** — use `random("seed")` from `remotion` or a fixed list.
- **Size with `L.unit`**, not pixels, so the scene works at 1080×1920 and 1920×1080. Check
  `L.vertical` to change layout direction. Stay inside `SceneShell` so content respects the TikTok
  safe area and doesn't collide with captions.
- **Pace to the narration** with `useCue` (above). If the narration says "first… then…
  finally…", make three reveals on those words.
- **Three.js:** wrap in `<ThreeCanvas width={int} height={int}>` from `@remotion/three` — width and
  height must be integers (use `Math.round`). Animate from `frame`, not `useFrame`.
- **Images/SVG:** put files in `public/videos/<slug>/img/` and load with
  `<Img src={staticFile("videos/<slug>/img/x.svg")} />` (`Img` waits for loading; plain `<img>` may
  render blank). Inline SVG in JSX is often simplest.
- Keep text in Vietnamese with the theme font (`t.font`) so diacritics render correctly.

## GSAP example
```tsx
const box = useRef<HTMLDivElement>(null);
useGsap((tl) => {
  tl.fromTo(box.current, { x: -L.unit * 40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, 0.2)
    .to(box.current, { rotate: 360, duration: 1 }, 1.5);
});
return <div ref={box} style={{ opacity: 0 }} />;  // initial style = GSAP "from" state
```

## Verify
`npx tsc --noEmit` must pass, then `bash scripts/stills.sh <slug>` and **look at** the PNGs for
that scene (mid + end frames) before doing a full render.
