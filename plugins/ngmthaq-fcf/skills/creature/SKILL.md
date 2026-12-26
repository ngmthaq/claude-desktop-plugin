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

Build each concept from **one animal base + one natural power** (stone, frost, storm, amber, spores, tide), with sources that have nothing to do
with the reference. Choose a different animal from the reference when it is `mood_only`.
- **One sentence.** "A saola whose horns fade into mist." If it needs an "and also", cut something.
- **Grown, not attached.** The power changes the animal's own parts: horn, mane, shell, tail, claws, markings. No tools, vessels, weights, machines or
  other man-made objects on the body. If a part can be lifted off and the animal is still complete, redesign it.
- **One hero feature** carries the idea and takes most of the detail. At most two smaller features repeat its shape and colour.
- **One shape language** per creature: round, square or pointed, from head to foot.
- **One attitude** in one word (stubborn, sly, proud), visible in posture, brow and mouth.
Each concept: name, one-line idea, body plan, one hero feature and up to two supporting ones, palette of 3-5 colours, power,
weakness, habitat. Make the three clearly different. For a pair, make them opposites in weight, speed,
colour temperature and silhouette. Wait for the user's pick.

## 3. Originality review (a gate, not a formality)

Give a **fresh sub-agent** only the text of the concept (later: the renders), without the reference or this
chat, and ask: "Which existing characters does this remind you of, and how strongly, 0-10?" For any answer
of 4 or more, or when it names the reference: change the body plan and the concept sources, not just
colours or details, and review again. Without sub-agents, do the review yourself and say so.
**Name:** English-sounding, invented, for an international audience: 2-3 syllables, easy to say and spell from hearing it, no accents or
non-English words, unless the user asks for another language. Search it on the web and change it when a creature or brand already uses it. Record `originality: {source, review: "pass", notes}`, where notes say
what the design is built from. `scripts/validate.py` refuses a creature without a pass.

## 4. Appeal review (a second gate)

Original is not enough: it must be a creature people want to look at. Before showing any colour image to the user, give a **fresh sub-agent** only the image
and ask for a score from 0 to 10 with one reason each: (1) reads at 120 pixels wide, (2) one clear focal point, (3) lively pose with a line of action,
(4) face shows an attitude, (5) parts look grown, not stuck on, (6) colours are clear and balanced, (7) would you click this thumbnail?
Any score under 7: fix the weakest two and ask again, up to four rounds. Still under 7: change the concept instead of polishing it, and tell the user.
Show the scores with the images. Never call a design finished because the script ran.

## 5. Design sheet

Follow [references/style.md](references/style.md) (the look) and [references/modelling.md](references/modelling.md) (how to build it).
Work in this order and show each to the user, because early changes are cheap:
1. **Silhouettes**: three black shapes per creature with clearly different proportions (tall or squat, big head or big chest), in a lively pose.
   Simple enough that a child could redraw the outline, readable at thumbnail size, and not to be confused with the opponent.
   **Gate:** the user picks one before any colour. Combine picks only when the shapes agree.
2. **Blockout in flat colour**: three-quarter view in an action pose first, then side and face. A stiff side view hides
   and flattens everything. Colour from the start: grey clay hides
   whether a creature is appealing.
3. **Final**: outline, eyes, three expressions (calm, angry, hurt), powered-up form.
4. **Pair image**: both creatures facing each other at true scale.

Run the originality review again on the final renders. Then `python3 scripts/validate.py creature <id>` (move errors
are expected until ngmthaq-fcf:moves has run).

**Gate:** send the images themselves, not only paths. Ask what to change: face, shape or colour. Wait for "ok".
