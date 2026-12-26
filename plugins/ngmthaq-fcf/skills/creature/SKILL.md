---
name: creature
description: Design and model an original fictional creature for a fight video, in anime creature style. Takes a reference image (used for mood and role only), the user's own drawing, a real animal or a text idea, and makes creature.json, a design sheet and a rigged Blender build script. Use when the user sends a creature image, says "tạo quái vật", "thiết kế nhân vật", "tạo con giống hình này", "fictional creature", or asks to fix how a creature looks.
---

# ngmthaq-fcf:creature — idea → original creature

Output in `creatures/<id>/`: `creature.json`, `build.py`, `preview/`. The user's image stays in `refs/`.
A filled example is in the pipeline skill's `examples/creature-*.json`. Moves come later (ngmthaq-fcf:moves).

## 1. Decide what the reference is

| Reference | `originality.source` | How to use it |
| --- | --- | --- |
| The user's own drawing or character | `own_design` | Follow it closely. Ask once if it is theirs when that is unclear. |
| Real animal, plant, rock, weather | `real_animal` | Use its anatomy and texture freely. |
| A character from a game, film, show, toy or brand, or art by someone else | `mood_only` | Read the mood card below, then put the image away. |
| No image | `text_only` | Start from the idea. |

**Mood card** (for `mood_only`): write only five words or short phrases: weight, speed, temperament, fighting
role, energy. Example: "heavy, slow, stubborn, fortress, builds pressure". Do not write down its shape,
colours, markings, body parts, weapons, name or signature attack. Tell the user in one line that this
creature will share the feeling and be a new design. If they ask to go closer to the original, or to
keep it and swap an element or a detail, keep the new design and offer to raise its appeal instead:
face, proportions, colour, pose, detail.

## 2. Offer three concepts

**Start from a real source, not from rules.** For each concept collect 4-8 pictures of the real animal and the natural power (CC0 or public domain, or the
user's own photos): skeleton, muscles, a threatening pose, the material close up. Note what makes that animal impressive (a gaur's shoulder wall, a
shoebill's stare) and build the design around it. The pictures supply anatomy, surface and attitude; **they never replace the kind**:
a dragon drawn from monitor lizards and bats still has to be a dragon, not a lizard. The user's own drawing, when there is
one, comes before everything else. Characters and other artists' work are never part of this board.

Build each concept from **one animal base + one natural power** (stone, frost, storm, amber, spores, tide), with sources that have nothing to do
with the reference. **Keep the kind of creature the user wants.** If they ask for a dragon, all three concepts are dragons;
never swap it for another animal to be safe. When the reference is `mood_only`, ask which kind they want if they have not said, then design a new one of that
kind from real animals and nature: its own build, colours, hero feature and way of using its power, none of them taken from the reference.
- **One sentence.** "A saola whose horns fade into mist." If it needs an "and also", cut something.
- **Grown, not attached.** The power changes the animal's own parts: horn, mane, shell, tail, claws, markings. No tools, vessels, weights, machines or
  other man-made objects on the body. If a part can be lifted off and the animal is still complete, redesign it.
- **One hero feature** carries the idea and takes most of the detail. At most two smaller features repeat its shape and colour.
- **One shape language** per creature: round, square or pointed, from head to foot.
- **One stature**: cute, agile or majestic (`references/style.md`). Fighters are majestic unless the user wants otherwise. Small animals such as mice become
  a giant beast of that kind, with adult proportions, not an enlarged pet.
- **One attitude** in one word (stubborn, sly, proud), visible in posture, brow and mouth.
Each concept: name, one-line idea, body plan, one hero feature and up to two supporting ones, palette of 3-5 colours, power,
weakness, habitat. Make the three clearly different. For a pair, make them opposites in weight, speed,
colour temperature and silhouette. Wait for the user's pick.

## 3. Kind check (the first gate, before any other review)

Write the kind in `creature.json` (`"kind": "dragon"`) with its **must-haves**: the 4-6 traits by which anyone, anywhere, knows it. They belong to
everybody and stay in every version. The two asked for most:
- **Dragon:** long arched neck clearly set off from the body, horned reptile head, two large wings growing from the shoulders, deep chest, strong hind legs, long
  tapering tail. Not: fins or fans along the flanks, a flat lizard crawl, a snout on a neckless body.
- **Turtle:** one closed domed shell covering the back, with a visible rim; head, four legs and short tail coming out from under it; toothless beak; thick
  column legs. Not: loose scales or plates, a raised tail, a long snout with teeth.

For another kind, list the must-haves yourself and show them to the user. Then give a **fresh sub-agent** only the black silhouette and ask: "What animal or mythical
creature is this? One word." Ask three separate times. All three must name the kind. If not, stop: fix the must-haves and ask again. No colour, no
other review and no showing it to the user until this passes. Repeat the check on the coloured three-quarter view. Record `kind_check: "pass"`.

## 4. Originality review

Give a **fresh sub-agent** only the text of the concept (later: the renders), without the reference or this chat, and say: "This is an original <kind>. Ignore what every
<kind> has. Does the *combination* of build, head, colours, markings, main feature and power match one particular existing character? Which, and how strongly, 0-10?"
Being a dragon with wings or a turtle with a shell is **not** resemblance and never lowers the result.
For 4 or more, or when it names the reference: **keep the kind and its must-haves**, and change at least three of the others together (build, head and horn shape, colours, markings,
main feature, way of using its power). Never solve it by turning the creature into another animal, and never by lowering the bar. Without sub-agents, do the
review yourself and say so.

**Name:** English-sounding, invented, for an international audience: 2-3 syllables, easy to say and spell from hearing it, no accents or
non-English words, unless the user asks for another language. Search it on the web and change it when a creature or brand already uses it. Record `originality: {source, review: "pass", notes}`, where notes say
what the design is built from. `scripts/validate.py` refuses a creature without a pass.

## 5. Appeal review

Original is not enough: it must be a creature people want to look at. Before showing any colour image to the user, give a **fresh sub-agent** only the image
and ask for a score from 0 to 10 with one reason each: (1) reads at 120 pixels wide, (2) one clear focal point, (3) lively pose with a line of action,
(4) face shows an attitude, (5) parts look grown, not stuck on, (6) colours are clear and balanced, (7) would you click this thumbnail? (8) for majestic
creatures: does it look 5 metres tall with no scale reference?
Any score under 7: fix the weakest two and ask again, up to four rounds. Still under 7: change the concept instead of polishing it, and tell the user.
Show the scores with the images. Never call a design finished because the script ran.

## 6. Design sheet

Follow [references/style.md](references/style.md) (the look) and [references/modelling.md](references/modelling.md) (how to build it).
Work in this order and show each to the user, because early changes are cheap:
1. **Silhouettes**: three black shapes per creature with clearly different proportions (tall or squat, big head or big chest), in a lively pose.
   Simple enough that a child could redraw the outline, readable at thumbnail size, and not to be confused with the opponent.
   Only silhouettes that passed the kind check are shown. **Gate:** the user picks one before any colour. Combine picks only when the shapes agree.
2. **Blockout in flat colour**: three-quarter view in an action pose first, then side and face. A stiff side view hides
   and flattens everything. Colour from the start: grey clay hides
   whether a creature is appealing.
3. **Final**: outline, eyes, three expressions (calm, angry, hurt), powered-up form.
4. **Pair image**: both creatures facing each other at true scale.

Run the kind check and the originality review again on the final renders. Then `python3 scripts/validate.py creature <id>` (move errors
are expected until ngmthaq-fcf:moves has run).

**Gate:** send the images themselves, not only paths. Ask what to change: face, shape or colour. Wait for "ok".
