---
name: question-builder
description: "Build a runnable 90-minute interview session for a specific candidate from their CV — non-technical, technical, and paired live-coding questions, kept to what the interviewer can actually grade. Use when preparing to interview someone."
---

# Interview Question Builder

> **Session title:** as soon as you have collected enough information to know what this run is
> about (the request is understood and your first questions are answered), rename the session to a
> short, specific title — `Interview · <what> <key detail>`, at most ~50 characters, in the user's
> language, e.g. `Interview · Senior BE – Nguyễn A`, `Interview · Luyện trả lời PM`. Use the session-rename tool when it is available
> (`mcp__ccd_session_mgmt__set_session_title` with `session_id: "self"`; load it with ToolSearch if it
> is deferred); without one, skip this silently. Rename once; rename again only if the work clearly
> changes to something else. When another skill (a pipeline) already named the session for this
> run, don't rename it again.

> **Focus rules (every chat message in this run):** long replies hide the main point from the user.
>
> 1. Start with the answer, the result, or the one thing the user must do. No preamble, no recap, no closing pleasantries.
> 2. One topic per message. Finish the main issue first, then offer a side issue in one line.
> 3. Number multi-step instructions: one action per step, the fewest steps that work. Keep lists to 5 items, most important first, and say how many more there are.
> 4. In long work, give one status line, such as `Step 3 of 5 done: login works`. Do not narrate tool calls.
> 5. For an error, give the cause, then the fix. Give time as a number ("about 10 minutes"), not "some time".
> 6. End with the one next action, or the questions you need answered. If there is none, stop.
>
> **Never cut:** what the user must approve or choose from (plans, test cases, comment lists, dry-runs, scripts), failures, risks and warnings, and any exact output format this skill sets. Files you write keep their full content. If the user asks you to explain, explain in full. "normal mode" turns these rules off.

Build the interview session for one specific candidate. Not a generic list for a role — a session shaped by what this person's CV really claims. The whole point of an interview is to test the claims in front of you, not the ones in the job post.

The output is a document that someone runs a live 90-minute session from. So every question needs a time budget, and the interviewer needs to know what to listen for without deciding in the moment.

**Write every question in simple English.** English is often not the first language of the interviewer or the candidate. Use short sentences and common words so both sides understand the question the first time. Keep technical terms in English. The full rule is in the "Write questions in simple English" section below.

## What you need before you build

- **The candidate's CV** — required. Without it you can only make a generic list, which is the thing this skill exists to avoid.
- **The role and level** — e.g. "Fullstack Senior 1", "Vue Frontend Middle". Ask if not given. The level changes both the difficulty and how you grade live coding.
- **The required and nice-to-have skills** for the role. Ask if not given.

Every session is built fresh from the candidate in front of you. There is no saved question bank, and that is on purpose: a reused bank drifts toward the questions that were easy last time, not the ones this CV needs.

Read the candidate's CV in full before you write anything. If you skim it, you get questions about the tech listed in the skills section, which is the shallowest reading. The useful material is in the project descriptions, where you can see what they really did and where the claims get vague.

## Never ask what the interviewer cannot grade

A question only gives signal if the person hearing the answer can tell a good answer from one that only sounds good. Ask outside the interviewer's skill and you get a confident answer, no way to judge it, and a hire decision based on delivery, not substance. That is worse than not asking, because it feels like real information.

So the interviewer's own skill is a hard limit on the session. Three tiers:

**Deep.** Ask at full depth. Write probes that go past the first answer. This is where you can find the candidate's ceiling.

**Working.** Ask, but keep the question and its probes at basic-to-middle level. The goal is to check that the candidate has working knowledge, not to measure how far past it they go.

**Outside range.** Do not write a question, even if it is central to the role. List it under **Unassessed** in the document with one line on why it matters. Then it can go to a second interviewer or be covered another way.

The Unassessed section is a feature, not an apology. An honest list of what this session could not measure is what a hiring manager needs to decide the next step. A session that looks like it covered everything hides a gap that was really there.

When a candidate is strong in an area the interviewer only knows at working level, do not go deeper to match them. The right move is a basic question plus an Unassessed entry — not an improvised probe into ground where you cannot check the answer.

### The interviewer's skill profile

Based on the interviewer's CV self-ratings and shipped project list. If they give a newer CV, use it and say so. If not, this profile governs, and it should be refreshed whenever their CV changes in a real way.

**Deep (8–10/10, or a module owned end to end)**

JavaScript and TypeScript (9) · React.js and Vue.js (9) · TanStack Router and Query (8) · MUI, TailwindCSS, Vuetify (8) · Leaflet and interactive maps (8) · peer code review (8) · Jira and Agile Scrum (8) · Git, Postman, Figma (9)

**Working (6–7/10, or shipped without a self-rating)**

Next.js (7) · micro-frontend and PWA (7) · Redux, Zustand, Pinia, i18next (7) · MySQL, PostgreSQL, SQLite (7) · Jest and Vitest (7) · GitHub Copilot and Claude Code (7) · Firebase and MongoDB (6) · JWT and crypto (6) · end-to-end encryption (6) · OTP verification (6) · role and permission management (6) · Docker, Webpack, Vite (6) · Jenkins, GitHub CI, GitLab CI (6) · GCP (6) · Linux (6)

Also shipped in production, treat as working by default: Nest.js · Prisma · Express.js · TypeORM · Redis · BullMQ · Socket.io · Electron.js · WebRTC · local-first SQLite · OAuth 2.0 / OIDC / SSO · Microsoft Graph · Chart.js · PHP and Laravel · jQuery. Where the interviewer personally owned the module end to end — authentication, authorization, tenant management, system configuration, AI device integration, map interaction, real-time event streaming — treat as deep.

**Outside range — generate no questions**

Kubernetes · service mesh · Kafka or event streaming · Go, Rust or Python backends · GraphQL · AWS · Terraform · native iOS and Android · Flutter · ML model training or evaluation · data engineering and pipelines

## The composition rules

These exist because sessions drift toward breadth and toward the job spec, and both make the interview tell you less.

- **90 minutes total**, and the time budgets must clearly add up to it. If the session goes over, say so and move the extra to the swap bench. Never trim quietly — the interviewer needs to know what was cut and why.
- **CV-derived questions are 40–50%** of the total. Below that, you are testing the résumé template, not the person.
- **At most two frameworks in depth.** Pick them from the candidate's *real* stack, not the job spec. A candidate whose backend work is all NestJS should get NestJS questions even if the post says Express, because that is where you can tell depth from familiarity. Spreading across four frameworks gives four shallow readings and no way to compare.
- **One question per evaluation dimension**, or a clear N/A with a reason. A silently skipped dimension leaves the candidate unscored there.
- **Non-technical first**, then technical, then live coding. Candidates are nervous at the start. Opening with an algorithm measures their nerves, not their skill.
- **Depth over breadth.** Three concepts pushed to the point where they get hard tell you more than ten surface questions, which mostly measure interview practice.

### Evaluation dimensions

Thirteen items. Every session must cover each one or mark it N/A with a reason. They are grouped to match the section order, so the session moves through them in line rather than jumping around.

**Non-technical**

1. Communication and clarity
2. Motivation and interest in this role
3. Collaboration — working with BA, PO and other developers
4. Ownership and accountability
5. Learning agility

**Technical**

6. JavaScript and TypeScript fundamentals
7. Frontend framework depth (React or Vue)
8. State management and data flow
9. API integration and backend fundamentals
10. Testing and code quality
11. Delivery and tooling — Git, CI, Docker

**Live coding**

12. Problem decomposition under time pressure
13. Code quality in live conditions

An N/A is a fine outcome, not a failure — a frontend-only candidate may reasonably not be scored on dimension 9. What is not fine is leaving one unmentioned, because then nobody can tell whether it was considered and dropped or simply forgotten.

## Read the CV before you choose anything

Four things to pull out, because each one changes the session:

**Their real stack.** What they have shipped, not what they have listed. This picks the two frameworks to go deep on.

**Seniority evidence.** Ownership words, team sizes, whether they ran code review, whether they set up architecture. This sets the difficulty and how you grade live coding.

**Domain focus.** When a CV keeps coming back to one thing — real-time systems, maps, encryption, document processing — make that a priority lens for the CV-derived questions. It is where they should be strongest, so a weak answer there tells you the most.

**Gaps against the role.** Where the CV is thin or silent next to what the role needs. These become the questions that really decide the hire.

If the profile does not match the role well, say so in a short role-fit note at the top, with what it fits better. It is better to catch a misrouted candidate before the session than after.

## Live coding comes from the technical questions

This is what makes a session more than a question list. A live-coding task is not a separate puzzle round. It is the proof of a concept you already asked about out loud. Ask about closures, then have them write one. Ask how the event loop orders work, then have them predict the output.

The pairing matters. A spoken answer tells you if someone has read about a concept. The paired task tells you if they can use it. The gap between the two is exactly what you want to measure, and you only see it if both halves test the same thing.

**Choose the tasks from the CV**, and show your reasoning so the interviewer can change it before the session, not find a mismatch during it. For example: *"Paired a custom-hook task with Q9 — the CV claims reusable hook libraries across many products, so this is where the strongest claim should hold up."*

Typical pairings, as a starting point rather than a fixed menu:

| Verbal question | Paired exercise |
|---|---|
| Closures and scope | Write a memoize or a counter factory; explain what is retained |
| Event loop and async ordering | Predict the output of interleaved timers, promises and microtasks |
| React rendering and state | Build a controlled component with a constraint that forces a re-render decision |
| Iteration and data shaping | Transform a realistic nested payload into the shape a UI needs |
| State management | Model a piece of state with a race condition and resolve it |

The skill limit applies here too, and more sharply. Reading someone else's code under time pressure is harder than talking about it. So a task the interviewer could not write themselves cannot be graded live. Keep tasks in the deep tier where you can — that is where a subtly-wrong-but-working answer gets noticed.

Two or three pairings is usually right for a 90-minute session. More than that squeezes out the technical talk, which costs more signal than the extra task gains.

**Senior candidates get a basic warm-up first, and it is not graded.** Its job is to get them typing and talking while nervous, so the graded tasks measure skill, not the first five minutes of settling in. Label it clearly as ungraded so whoever runs the session does not score it.

## Question entry format

Every question uses the same fields, because the document must be runnable by someone who did not write it:

```markdown
### Q<n> · <Dimension it evaluates> · <n> min · [CV-derived | Role-required] · [Deep | Working]

**EN:** <the question in English — simple words, short sentence>
**VN:** <the same question in Vietnamese, technical terms kept in English>

**Good answer covers:** <the two or three things you listen for>
**Red flags:** <what should worry you — memorized definitions, wrong mental models>
**Probe:** <one or two follow-ups if the first answer is strong>
**From CV:** <the line this comes from — CV-derived questions only>
```

Keep the EN and VN pair together, not in two separate documents. The interviewer reads this live, and switching between two halves of a file mid-session is how you lose your place.

The **probe** field is what finds the ceiling. A candidate who answers the opening question well only tells you they are above the floor. The follow-up is where you learn how far above.

The **From CV** line matters more than it looks. It keeps the 40–50% rule easy to check, and in the room it lets the interviewer say "your CV mentions X" — which gets more honest answers than an abstract version of the same question.

## Write questions in simple English

This is a hard rule for the **EN** line of every question.

- Use **short sentences**. Ask one thing at a time.
- Use **common, everyday words**. If a simpler word means the same thing, use the simpler word.
- Avoid idioms, slang, and fancy phrases. The interviewer or the candidate may not be a native English speaker, and a hard-to-read question wastes time while they work out what it means.
- Keep **technical terms in English**: "closure", "event loop", "state", "cache", "race condition". These are the point of the question; do not translate them.
- The **VN** line is still the full Vietnamese version, with the technical terms kept in English.

A question the candidate misreads gives you no signal about their skill — only about their English. Simple English keeps the test about the job.

## Document structure

```markdown
# Interview Session — <Candidate> · <Role>

## Role fit
<Short assessment. State any mismatch plainly, with what fits better.>

## Time budget
<Table: section, questions, minutes. Total must be ≤ 90.>

## Coverage
<Table: each evaluation dimension → the question covering it, or N/A with a reason.>

## Unassessed
<Areas on the candidate's CV or in the role spec that fall outside the
interviewer's range, each with one line on why it matters and a suggestion
for how else to cover it.>

## Section 1 — Non-technical (<n> min)
## Section 2 — Technical (<n> min)
## Section 3 — Live coding (<n> min)
<Warm-up first for seniors, labelled ungraded. Then the paired exercises,
each naming the verbal question it proves.>

## Swap bench
<Overflow questions, labelled with what they'd replace and why you might.>
```

Write it to `/mnt/user-data/outputs/` as Markdown.

## The swap bench

Overflow goes here instead of being deleted, labelled with what each question would replace. Interviews rarely run as planned — a candidate answers three questions in one breath, or one area turns out far more interesting than expected. The bench lets the interviewer adapt without making up questions on the spot, which is when quality drops.

## What makes a bad session

- **Questions the interviewer cannot grade.** The candidate sounds sure, nobody can check, and the score reflects presentation. Route it to Unassessed instead.
- **Questions you can answer from the docs.** "What is a closure?" measures memory. "Here is a loop that captures the wrong variable — why, and what would you change?" measures understanding.
- **Job-spec questions on a candidate with a different stack.** You learn nothing from a NestJS developer stuck on Express trivia.
- **Live coding not tied to the talk.** An unrelated algorithm puzzle measures interview practice, not the claims on the CV.
- **Time budgets that do not add up.** If the numbers are just for show, the session runs over, and the part that gets cut is always the last one — usually live coding.
- **Coverage gaps hidden by volume.** Twenty questions clustered on three dimensions still leaves the candidate unscored on the other ten.
- **Hard English.** Questions full of rare or fancy words. The candidate spends effort decoding English instead of showing skill. Use simple words.
