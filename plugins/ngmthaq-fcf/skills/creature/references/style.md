# House look: anime creature style

A general look shared by many Japanese creature cartoons and games. It is about *how* things are drawn,
never about which creature. `lib/fcf_style.py` implements it.

- **Shapes:** one big simple form per body part, round against sharp. 70% plain area, 30% detail, with
  detail gathered at the face and the power source. No noise, no realistic pores or fur strands.
- **Proportions:** head about a third of the body length, large paws or feet, thick-to-thin limbs.
- **Line:** clean outline in a dark tint of the creature's main colour (`outline`). Thicker outside, thin or
  none inside. Width about 0.5-0.7% of body height.
- **Colour:** 3 main colours + 1 accent, clear blocks with crisp borders. The accent marks eyes and power.
- **Shading:** two flat tones, a third for highlights (`toon`). Shift the shadow in hue (towards violet or
  blue), don't just darken it. Start from `lights(scene)`: the tones follow brightness, so a stronger lamp or sky washes
  out the shadow and the main colour. The main tone should cover over half of the creature.
- **Eyes:** large, flat, layered: white, iris in two tones, pupil, one or two white highlights (`eye`). The lid
  and brow shape carry the emotion. Avoid bulging eyeballs and half-closed lids unless it is meant.
- **Effects:** drawn shapes (flame tongues, star bursts, crescent slashes, speed streaks) in 2-3 flat colours
  with a white core, held 2-3 frames each. Fewer, larger pieces beat many small ones.
- **Backgrounds:** softer than the creatures: painted gradients, no outline, lower contrast.
- **View transform:** Standard (`view(scene)`), so the palette stays as designed. Needs EEVEE.
