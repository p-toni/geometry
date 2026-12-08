# geometry — operating guide

This repository contains two coupled but deliberately distinct systems:

- `fieldwork/` is the background research system.
- `content/` + `src/` are the separate publication system (`toni.ltd`).

Do not let the publication thesis organize the research search space. Fieldwork may revise or break Geometry; Geometry does not get to pre-filter fieldwork.

## Re-entry brief

Read this file and `fieldwork/index.yml` first. Do not scan the whole repository on re-entry.

- **What Geometry is today:** an ongoing intellectual exploration backed by a scoped epistemic toolkit and background research environment (`fieldwork/`), plus a separate publication surface (`content/` + `src/`). Publication is an output when earned, never the objective of exploration.
- **Origin and motivation (pre-Fieldwork, `2026-01`–`2026-08`):** Geometry began as a personal inquiry into **bounded human understanding and human–AI collaboration** — how a bounded learner tells genuine structural ownership apart from fluent lookup or AI arrival (*"understanding is what remains when the source is closed"*), decides what differences to cut, keeps verification lighter than the loop it protects, and makes a mental map answerable to external consequence rather than self-certifying. That origin lives in the archived v1 essays (`docs/drafts/v1-archive/bounded-me.md`, `geometry-retrieval.md`, `allowed-ignorance.md`, `weak-geometry.md`, `me-plus-ai.md`, `the-world-answers.md`), audited in `docs/canon-v2.md` and reworked into grounded case essays in `content/writing/` (`the-container.md`, `the-cut.md`, `the-contact.md`, `the-curve.md`).
- **Why Fieldwork was created (`2026-09`):** `docs/canon-v2.md` diagnosed that the early corpus was inbreeding — theorizing external contact inside a self-citing room. Fieldwork was built to break that echo chamber by freezing the resulting thesis (`fieldwork/seed.md`) and exposing it to native, rival, hostile, and alien domains.
- **What we explored and why:**
  - *Fieldwork Round 001 (closed `2026-09-13`, `fieldwork/synthesis/003-round-001-close.md`):* tested the frozen starting thesis (`fieldwork/seed.md`: `boundedness → invariants → symmetries → compression → prediction/control → contact`) across 29 promoted artifacts, 13 probes (`9 answered`, `1 ambiguous`, `1 failed`, `2 bad_discriminator`), and 3 protocol-vs-baseline comparisons.
  - *Post-Round-001 escalations (`2026-09-15` to `2026-09-29`, `fieldwork/escalations/001..003`):* applied selective routing to three concrete external works — Buehler recursive scientific worlds (`001`), Dream-RSI replay worlds (`002`), and Yamazaki's QFT theory-space geometry (`003`).
- **What survived:**
  - A 5-part scoped inquiry toolkit (not a theory): (1) state relative capacity rather than invoking boundedness alone; (2) predeclare independent preservation criteria before selecting a partition; (3) require mechanisms to rule out alternatives rather than fit outcomes post hoc; (4) keep capability, explanatory level, system boundary, and verifier boundary explicit; (5) keep ontology open until contact discriminates alternatives.
  - Narrow capability dissociation (`prediction`, `intervention`, and `control` can separate in finite deterministic systems).
  - Selective accelerated research routing (`fieldwork/acceleration.md`): fast native research by default; anti-collapse machinery only when conflation risk or a discriminator earns it.
  - Post-Round-001 technical distinctions: passive representation vs. executable instrument vs. persistent artifact environment vs. representational regime transition (`001`); semantic guidance vs. support-limited historical replay worlds vs. generative world models, plus controller improvement with a fixed base model (`002`); geometry of an isolated representation vs. theory-space geometry vs. move-invariant global objects (`primitive + gluing + equivalence moves + preserved global object`) (`003`).
- **What was withdrawn (do not resurrect):**
  - The unified general Geometry theory and the frozen seed's inferential chain (`fieldwork/seed.md` remains frozen historical record).
  - The Round-001 working backbone as a single explanatory object (`fieldwork/working-backbone.md` remains historical record).
  - Running the full anti-collapse protocol by default.
- **Current intellectual orientation:**
  - Re-entering conversationally; optimizing for intellectual vitality over research throughput or administrative completeness.
  - *Provisional publication center (December 2026, `src/home/data.ts`):* holds a working Purpose (*"We understand not simply to know, but to become capable of discovering what we cannot yet imagine."*) and a provisional 7-line thesis (`bounded learner → structure → compression → representation → construction → contact → discovery`). Treat this as a provisional intellectual position, not a validated universal theory; the August 2026 6-line thesis is preserved as historical material, and `fieldwork/seed.md` remains immutable.
  - Round 001 is closed — do not reopen it or treat open branches or escalations as a backlog or debt.
  - Historical research (including failures, ambiguities, and bad discriminators) is preserved untouched.

### Fast re-entry reading path (2–3 files max by default)

1. `AGENTS.md` (this operating agreement and trajectory).
2. `fieldwork/index.yml` (compact current state, toolkit, and post-Round-001 escalations).
3. Open `fieldwork/synthesis/003-round-001-close.md`, `fieldwork/acceleration.md`, or specific `fieldwork/escalations/` files only when the conversation needs depth on them. Ignore `ASTRA.md` and `astra-handoff/` (historical Round-001 adjudication artifacts).

---

## Mode 1 — two-layer research & conversation model

### Foreground — intellectual conversation (default)

- Space for curiosity, intuition, dialogue, disagreement, and informal reconstruction.
- No mandatory conversational rituals, no obligation to converge, and no pressure to produce files, cards, or essays.
- The human retains ownership of intellectual commitments.
- The AI brings unfamiliar directions, competing explanations, counterexamples, and sharp questions — without forcing Geometry vocabulary onto the discussion.

### Background — fieldwork (selective, AI-invoked)

The human does not need to explicitly operate the research machinery. The AI recognizes when a thread warrants background work via `.agents/skills/research-router/SKILL.md` (`fieldwork/acceleration.md`):

- **Lane 1 — fast:** ordinary native research when a factual or explanatory check is needed.
- **Lane 2 — escalation:** lightweight anti-collapse pass when a question plausibly bundles competing mechanisms, objectives, explanatory levels, system boundaries, or verification regimes.
- **Lane 3 — deep:** `.agents/skills/anti-collapse-research/SKILL.md` (and `.agents/skills/adversarial-falsification/SKILL.md` when stress-testing a claim) **only** when a substantive falsifiable claim, specific missing coordinate, consequential rival decision, or cross-domain promotion candidate can fill an explicit discriminator contract (`target`, `strongest_rival`, `discriminating_consequence`, `verifier`, `decision_changed_if_A/B`).

Return **consequences** (what changes, what competes, what breaks) to the foreground conversation — not operational scaffolding or literature dumps.

> **The research system carries the frontier. The learner carries the consequences.**

Record durable artifacts in `fieldwork/` (for example `fieldwork/escalations/`) only when a background pass produces real displacement (a new distinction, contradiction, discriminating consequence, intervention or probe, or exposed hidden assumption) and the thread settles enough to warrant persisting state — do not write files mid-chat during casual exploration.

### Fieldwork file roles

```text
fieldwork/
  index.yml                 compact current state, toolkit, and routing
  acceleration.md           fast / escalation / deep routing model
  escalations/              post-Round-001 Lane 2 displacements
  synthesis/                source-closed reconstructions and Round-001 closeout
  seed.md                   frozen Round-001 starting thesis (historical record)
  working-backbone.md       Round-001 navigational hypothesis (historical record)
  backbone-status-001.md    Round-001 clause-level falsification status
  scouts/                   blind frontier exploration (Lane 3)
  branches/                 question-spaces with native vocabularies
  sources/                  provenance cards, one source per file
  collisions/               where independent branches genuinely interact
  probes/                   ways for the world/formal system/history to answer
  falsification/            adversarial attempts to break working claims
  audits/                   suppression and research-system audits
  meta/                     baseline-vs-protocol comparisons
  templates/                schemas; keep them weak
```

### Failure conditions (when running background Fieldwork)

Stop and correct course if background research starts to:

- impose routing rituals or machinery on casual foreground dialogue;
- search mainly for `geometry`, `invariants`, `interfaces`, `boundedness`, or other thesis vocabulary;
- translate a source into our language before it has a native account;
- count semantic resemblance as support or collapse unlike levels/boundaries;
- add a published essay because a new source feels exciting;
- use the archive as a substitute for reconstruction.

---

## Mode 2 — publication

Touch `content/` or `src/` only when explicitly working on publication; publication is never the objective of exploration.

The site is a thesis you can operate, fed by a Markdown content pool. A build step compiles content into `public/pool.json` and `src/pool/generated.ts`.

The entrance is the cosmic home (`src/cosmic/`): one composition whose three points of light open the encounters. The homepage selection is `src/cosmic/selection.ts`; the encounters are static pages under `public/encounters/` and talk to the site only through the interface in `public/encounters/lib/score.js`. Interior pages (`src/site/`) use a restrained editorial layout. Read `docs/cosmic-home.md` before changing the home: it keeps the routes, what is observed vs computed vs imagined, the encounter interface, rights and rollback.

### Workflow

```bash
pnpm pool:build   # required after any content edit
pnpm dev
pnpm test
pnpm test:browser # needs pnpm dev running
pnpm lint
pnpm build        # pool:build + typecheck + static export + seo
```

### Content layout

```text
content/{cluster}/{id}.md
```

Clusters: `writing` | `work` | `play` | `you`.

The `id` is kebab-case and must match a key in `src/pool/field.ts` `positions`. Do not add `pos` to frontmatter.

Typical frontmatter:

```yaml
---
id: allowed-ignorance
kind: essay
cluster: writing
title: allowed ignorance
date: 2026-07-28
rank: 0
excerpt:
  - "One-line thesis or hook."
links:
  - target: increasing-returns
    rel: cites
struct:
  lens: "understanding after the right omissions"
---
```

### Body → blocks

The Markdown body is parsed by `src/lib/parseBlocks.ts` and recast by `src/essaySystem/essayModel.ts`.

- `## Heading` → section
- plain paragraph → prose
- `> thesis: …` / `> **…**` → claim
- `> [aside|honesty|update] …` → callout
- `![caption](src)` → plate
- `:::contrast a | b` → comparison
- typed table → edge taxonomy
- numbered list → ladder
- `:::diagram` → diagram
- `<!-- block:motif -->` → motif
- `> pull: …` → pull quote
- `[[Title|id]]` → summoned reference

Essay chrome is rendered by `EssayReader`; do not repeat `# Title` in the body.

### Publication rules

- Edit atoms, not JSX. Never add MDX or React to content files.
- After editing `content/**/*.md` or `src/pool/field.ts`, run `pnpm pool:build`.
- New nodes require both a content file and `positions[id]` in `src/pool/field.ts`.
- Keep directed links within the relation types in `src/pool/types.ts`.
- Research notes do not belong in `content/writing/` until a synthesis round explicitly promotes them.

Anything deliberately local and untracked remains under `_local/`.