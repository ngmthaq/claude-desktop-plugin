# House look: anime creature style

A general look shared by many Japanese creature cartoons and games. It is about *how* things are drawn,
never about which creature. `lib/fcf_style.py` implements it.

- **Shapes:** one big simple form per body part, round against sharp. 70% plain area, 30% detail, with
  detail gathered at the face and the power source. No noise, no realistic pores or fur strands.
- **Proportions:** exaggerate, following the chosen **stature** below. Deep chest and narrow waist (or one huge mass and small feet), large paws, thick-to-thin
  limbs. Avoid real-animal averages and equal sizes: pick one part to be much bigger and one much smaller.
- **Pose:** one flowing curve from nose to tail tip, weight on some feet more than others, head turned a little to the viewer. No table legs.
- **Joining parts:** necks, manes, horns and tails swell or taper into the body, with a colour transition. No seams, stacked blocks or floating pieces.
- **Line:** clean outline in a dark tint of the creature's main colour (`outline`). Thicker outside, thin or
  none inside. Width about 0.5-0.7% of body height.
- **Colour:** 3 main colours + 1 accent, clear blocks with crisp borders. The accent marks eyes and power.
- **Shading:** two flat tones, a third for highlights (`toon`), in a few large clean shapes. Blotchy or ragged shadow
  edges come from lumpy normals: smooth the mesh or copy normals from a simple shell. Shift the shadow in hue (towards violet or
  blue), don't just darken it. Start from `lights(scene)`: the tones follow brightness, so a stronger lamp or sky washes
  out the shadow and the main colour. The main tone should cover over half of the creature.
- **Eyes:** large, flat, layered: white, iris in two tones, pupil, one or two white highlights (`eye`). The lid
  and brow shape carry the emotion. Avoid bulging eyeballs and half-closed lids unless it is meant.
- **Stature:** pick one with the user; it decides more than any detail. The numbers are
  a starting point: when the animal's own build or the silhouette the user likes says otherwise, follow that.

| | Cute | Agile | Majestic (default for fights) |
| --- | --- | --- | --- |
| Head : body length | 1 : 2-3 | 1 : 4-5 | 1 : 6-8 |
| Eyes | huge, round | medium, slanted | small, under a heavy brow |
| Mass | round belly | long legs, narrow waist | shoulders and chest 2-3 times the hips |
| Hero feature | as big as the head | as long as the body | wider or taller than the whole body |
| Pose | sitting, curious | mid-leap | planted, chest open, chin down or roaring |
| Camera | eye level | tracking | from the ground, 24-28 mm, creature fills the frame |

- **Majestic extras:** three levels of detail (one huge shape, a few medium plates or folds, small accents only at face and hero feature); thick neck and
  tail that continue the spine; scale cues (tiny stones, dust, birds); strong rim light and dark lower third.
- **Effects:** drawn shapes (flame tongues, star bursts, crescent slashes, speed streaks) in 2-3 flat colours
  with a white core, held 2-3 frames each. Fewer, larger pieces beat many small ones.
- **Backgrounds:** softer than the creatures: painted gradients, no outline, lower contrast.
- **View transform:** Standard (`view(scene)`), so the palette stays as designed. Needs EEVEE.
