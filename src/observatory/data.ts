import type {
  BasisMeta,
  CommitmentGuard,
  EncounterItem,
  EpochId,
  EpochMeta,
  ObservatoryNode,
  OperatorColumn,
  PerturbationPreset,
  StructuralEdge,
} from './types';

export const REPO_BLOB_BASE = 'https://github.com/p-toni/geometry/blob/main/';

export const EPOCH_ORDER: EpochId[] = ['origin', 'contact', 'fracture', 'horizon'];

export const EPOCHS: EpochMeta[] = [
  {
    id: 'origin',
    index: 0,
    code: '01',
    label: 'Origin',
    span: 'Jan – Jul 2026',
    force: 'Gravity',
    summary:
      'Personal inquiry into bounded human understanding, structural ownership vs. fluent AI lookup, and maps answerable to consequence.',
  },
  {
    id: 'contact',
    index: 1,
    code: '02',
    label: 'Contact',
    span: 'Aug – Sep 11',
    force: 'Contact',
    summary:
      'Audit diagnoses essay inbreeding; four grounded case essays ship; the six-link Geometry thesis is frozen as seed.md to face outside domains.',
  },
  {
    id: 'fracture',
    index: 2,
    code: '03',
    label: 'Fracture',
    span: 'Sep 13, 2026',
    force: 'Displacement',
    summary:
      'Fieldwork Round 001 closes by subtracting commitments: unified Geometry theory withdrawn; 5 scoped inquiry guards and narrow capability dissociation survive.',
  },
  {
    id: 'horizon',
    index: 3,
    code: '04',
    label: 'Horizon',
    span: 'Sep 15 – Now',
    force: 'Expansion',
    summary:
      'Three selective escalations (Buehler worlds, Dream-RSI replay, QFT theory spaces) plus open attractions — including consciousness — without reopening a grand theory.',
  },
];

export const BASES: BasisMeta[] = [
  {
    id: 'trajectory',
    keyHint: 'T',
    label: 'Trajectory',
    subtitle: 'Time × epistemic stratum — watch the unified theory fracture on Sep 13',
    inspiration: 'Dream-RSI · history as replayable trajectory',
  },
  {
    id: 'operators',
    keyHint: 'O',
    label: 'Operators',
    subtitle: 'Structural gluing columns — see cross-era kin align by mechanism',
    inspiration: 'QFT Theory-Space · structure visible under basis change',
  },
  {
    id: 'displacement',
    keyHint: 'D',
    label: 'Displacement',
    subtitle: 'Concentric epistemic shells around the original motivating question',
    inspiration: 'Observatory radial chart · gravity vs. outward expansion',
  },
];

export const OPERATOR_COLUMNS: Array<{ id: OperatorColumn; label: string; short: string }> = [
  { id: 'capacity-cut', label: 'Capacity & Cut', short: 'Capacity / Cut' },
  { id: 'preservation-equiv', label: 'Preservation', short: 'Preservation' },
  { id: 'access-control', label: 'Access & Control', short: 'Access / Control' },
  { id: 'contact-verifier', label: 'Contact & Verifier', short: 'Contact / Verifier' },
  { id: 'frontier-world', label: 'Frontier & World', short: 'Frontier / World' },
];

export const COMMITMENT_GUARDS: CommitmentGuard[] = [
  {
    id: 'relative-capacity',
    code: 'G1',
    shortLabel: 'Relative capacity',
    rule: 'State the capacity relation between learner and space instead of invoking boundedness alone.',
    originNote: 'Forced by the 4-state finite counterexample that broke Seed Clause 1.',
    nodeId: 'guard-relative-capacity',
    operator: 'capacity-cut',
  },
  {
    id: 'independent-preservation',
    code: 'G2',
    shortLabel: 'Independent preservation',
    rule: 'Predeclare what a representation or partition must preserve before seeing the desired split.',
    originNote: 'Forced by the quotient-class vacuity probe showing post-hoc indexing excludes nothing.',
    nodeId: 'guard-independent-preservation',
    operator: 'preservation-equiv',
  },
  {
    id: 'rule-out-rivals',
    code: 'G3',
    shortLabel: 'Rule out rivals',
    rule: 'Require mechanisms to forbid alternatives rather than redescribe observed outcomes after the fact.',
    originNote: 'Forced by the accessibility-buckets vacuity probe in finite state spaces.',
    nodeId: 'guard-rule-out-rivals',
    operator: 'contact-verifier',
  },
  {
    id: 'explicit-boundaries',
    code: 'G4',
    shortLabel: 'Separate boundaries',
    rule: 'Keep capability (predict/intervene/control), explanatory level, system boundary, and verifier explicit.',
    originNote: 'Supported by finite-state dissociation proofs and comparison-hygiene guards.',
    nodeId: 'guard-explicit-boundaries',
    operator: 'access-control',
  },
  {
    id: 'open-ontology',
    code: 'G5',
    shortLabel: 'Keep ontology open',
    rule: 'Do not collapse constructed, enacted, selected, or discovered structure before contact discriminates.',
    originNote: 'Round 001 kept plural structure as an anti-collapse taxonomy rather than a law.',
    nodeId: 'guard-open-ontology',
    operator: 'frontier-world',
  },
];

export const OBSERVATORY_NODES: ObservatoryNode[] = [
  /* ── 01 · ORIGIN (Jan – Jul 2026) ── */
  {
    id: 'bounded-me',
    label: 'bounded me',
    shortLabel: 'bounded me',
    date: '2026-01-11',
    epoch: 'origin',
    layer: 'memory',
    statusTag: 'V1 ORIGIN',
    operator: 'capacity-cut',
    repoPath: 'docs/drafts/v1-archive/bounded-me.md',
    quote: 'Boundedness is not a mood. Training optimizes the interior dials; it never widens the hard structural wall.',
    summary:
      'Opening v1 study separating hard structural limits (HSL) from trainable dynamic loop parameters (DLP) — asking what makes one paragraph become a lever.',
    displacement:
      'Survived into the Apollo 11 container essay, while its universalized claim ("boundedness implies incompleteness") later failed a finite counterexample.',
    nextQuestion:
      'Where in your current work are you trying to train an interior dial when the real constraint is a hard wall?',
    keywords: ['bounded', 'capacity', 'limit', 'wall', 'hsl', 'dlp', 'container', 'memory', 'bandwidth'],
    guardEffects: {
      'relative-capacity': {
        verdict: 'illuminated',
        note: 'HSL vs. DLP already points toward capacity relative to task load, not bare finiteness.',
      },
    },
  },
  {
    id: 'geometry-retrieval',
    label: 'geometry > retrieval',
    shortLabel: 'geometry > retrieval',
    date: '2026-02-14',
    epoch: 'origin',
    layer: 'memory',
    statusTag: 'V1 ORIGIN',
    operator: 'preservation-equiv',
    repoPath: 'docs/drafts/v1-archive/geometry-retrieval.md',
    quote: 'I kept mistaking arrival for ownership. Understanding is what remains when the source is closed.',
    summary:
      'The founding distinction behind the whole repository: with AI making fluent lookup cheap, real understanding is the relational structure you can rebuild without looking.',
    displacement:
      'Became Fieldwork’s source-closed reconstruction rule — still load-bearing even after the unified Geometry theory was withdrawn.',
    nextQuestion:
      'Which idea you have been carrying fluently lately would collapse if you tried to rebuild it from scratch with every tab closed?',
    keywords: ['understanding', 'retrieval', 'ownership', 'fluency', 'source-closed', 'reconstruction', 'ai'],
    guardEffects: {
      'independent-preservation': {
        verdict: 'illuminated',
        note: 'Source-closed reconstruction tests whether structure survives rotation without leaning on lookup.',
      },
      'explicit-boundaries': {
        verdict: 'illuminated',
        note: 'Separates fluent generation from genuine learner ownership.',
      },
    },
  },
  {
    id: 'allowed-ignorance',
    label: 'allowed ignorance',
    shortLabel: 'allowed ignorance',
    date: '2026-06-15',
    epoch: 'origin',
    layer: 'memory',
    statusTag: 'V1 ORIGIN',
    operator: 'capacity-cut',
    repoPath: 'docs/drafts/v1-archive/allowed-ignorance.md',
    quote: 'Failure looks less like chaos than like the return of a difference I stopped paying for.',
    summary:
      'Treated omission not as laziness but as equivalence-making — licensing a collapse whose unpaid cost returns later as a fracture.',
    displacement:
      'Reworked with external historical contact into the published essay "the cut" (1981 Hyatt Regency walkways).',
    nextQuestion:
      'What distinction are you currently treating as cosmetic that could return as a structural load?',
    keywords: ['cut', 'ignorance', 'omission', 'equivalence', 'fracture', 'difference', 'compression'],
    guardEffects: {
      'independent-preservation': {
        verdict: 'illuminated',
        note: 'Names what a cut licenses collapsing — and what breaks when the preservation criterion is hidden.',
      },
    },
  },
  {
    id: 'me-plus-ai',
    label: 'me + ai',
    shortLabel: 'me + ai',
    date: '2026-06-28',
    epoch: 'origin',
    layer: 'memory',
    statusTag: 'V1 ORIGIN',
    operator: 'access-control',
    repoPath: 'docs/drafts/v1-archive/me-plus-ai.md',
    quote: 'Stacking is how verification becomes heavier than the loop it was meant to protect.',
    summary:
      'Early control-spec thinking on human–AI coupling: when guardrails and ceremonies accumulate, the stabilizer turns into tax.',
    displacement:
      'Directly anticipated Round 001’s soap-bubble meta-test and the post-Round-001 shift to selective accelerated routing.',
    nextQuestion:
      'Where has a safeguard or workflow in your life quietly crossed from stabilizer into tax?',
    keywords: ['ai', 'loop', 'verification', 'stacking', 'overhead', 'control', 'coupling', 'ceremony'],
    guardEffects: {
      'explicit-boundaries': {
        verdict: 'illuminated',
        note: 'Distinguishes verification cost from the loop being regulated.',
      },
      'rule-out-rivals': {
        verdict: 'illuminated',
        note: 'Warns against assuming more protocol automatically beats a simpler loop.',
      },
    },
  },
  {
    id: 'the-world-answers',
    label: 'the world answers',
    shortLabel: 'world answers',
    date: '2026-07-01',
    epoch: 'origin',
    layer: 'memory',
    statusTag: 'V1 ORIGIN',
    operator: 'contact-verifier',
    repoPath: 'docs/drafts/v1-archive/the-world-answers.md',
    quote: 'A map cannot certify itself from the inside. It has to meet consequence.',
    summary:
      'Argued that compression and coherence mean nothing without an external return channel — yet ironically cited ten traditions and mostly other essays in the same repo.',
    displacement:
      'Its own inbreeding exposed the need for Fieldwork; its grounded counterpart became "the contact" (1628 warship Vasa).',
    nextQuestion:
      'What belief are you currently checking only against people or models that share your vocabulary?',
    keywords: ['contact', 'world', 'answer', 'consequence', 'feedback', 'verifier', 'self-certify'],
    guardEffects: {
      'rule-out-rivals': {
        verdict: 'fractured',
        note: 'The v1 essay argued for contact via a 10-tradition literature tour instead of a discriminating test.',
      },
      'explicit-boundaries': {
        verdict: 'illuminated',
        note: 'Highlights why generator and verifier cannot sit inside the same closed room.',
      },
    },
  },

  /* ── 02 · CONTACT (Jul – Sep 11, 2026) ── */
  {
    id: 'canon-v2',
    label: 'canon v2 audit',
    shortLabel: 'canon v2 audit',
    date: '2026-07-29',
    epoch: 'contact',
    layer: 'memory',
    statusTag: 'DIAGNOSIS',
    operator: 'contact-verifier',
    repoPath: 'docs/canon-v2.md',
    quote: 'The corpus theorizes feedback inside a room with no feedback. Every essay must earn external contact.',
    summary:
      'Editorial self-audit that diagnosed ten v1 essays as three ideas inbreeding inside a closed loop — catalyzing both the grounded rewrites and the creation of Fieldwork.',
    displacement:
      'Turned Geometry outward: stopped treating prose coherence as validation and triggered the construction of an anti-collapse research substrate.',
    nextQuestion:
      'What would an honest audit say is inbreeding in your current thinking?',
    keywords: ['audit', 'inbreeding', 'canon', 'feedback', 'literature tour', 'fieldwork', 'echo chamber'],
    guardEffects: {
      'rule-out-rivals': {
        verdict: 'illuminated',
        note: 'Refused to mistake internal cross-referencing for external contact.',
      },
    },
  },
  {
    id: 'the-container',
    label: 'the container',
    shortLabel: 'the container',
    date: '2026-08-24',
    epoch: 'contact',
    layer: 'memory',
    statusTag: 'ESSAY',
    operator: 'capacity-cut',
    siteHref: '/read/the-container',
    repoPath: 'content/writing/the-container.md',
    quote: 'The alarms did not mean the computer was broken. They meant it was full.',
    summary:
      'Apollo 11’s 1201/1202 alarms: an eight-slot computer that shed non-vital tasks out loud instead of pretending capacity was infinite.',
    displacement:
      'Grounded capacity thinking in a real engineered wall — naturally aligned with relative capacity rather than vague boundedness.',
    nextQuestion:
      'What would a 1202 alarm look like for an attention or research system — dropping load by design instead of silently degrading?',
    keywords: ['apollo', '1202', 'container', 'slots', 'capacity', 'load', 'wall', 'essay'],
    guardEffects: {
      'relative-capacity': {
        verdict: 'illuminated',
        note: 'Eight executive slots against landing radar load is an explicit capacity relation.',
      },
    },
  },
  {
    id: 'the-cut',
    label: 'the cut',
    shortLabel: 'the cut',
    date: '2026-08-24',
    epoch: 'contact',
    layer: 'memory',
    statusTag: 'ESSAY',
    operator: 'preservation-equiv',
    siteHref: '/read/the-cut',
    repoPath: 'content/writing/the-cut.md',
    quote: 'One rod became two. Nothing about it looked different, and the load at the connection doubled.',
    summary:
      '1981 Hyatt Regency walkway collapse: a local fabrication change treated two rod configurations as equivalent because what had to be preserved at the nut was never explicitly carried across the seam.',
    displacement:
      'Concrete witness for why equivalence is never free — local substitutions must declare what global load they preserve.',
    nextQuestion:
      'Where has a seemingly harmless local simplification quietly doubled load at a connection you aren’t measuring?',
    keywords: ['hyatt', 'cut', 'rod', 'seam', 'load', 'gluing', 'equivalence', 'local', 'compose'],
    guardEffects: {
      'independent-preservation': {
        verdict: 'illuminated',
        note: 'Visual geometry stayed invariant while box-beam nut load doubled — a textbook missing preservation criterion.',
      },
    },
  },
  {
    id: 'the-contact',
    label: 'the contact',
    shortLabel: 'the contact',
    date: '2026-08-24',
    epoch: 'contact',
    layer: 'memory',
    statusTag: 'ESSAY',
    operator: 'contact-verifier',
    siteHref: '/read/the-contact',
    repoPath: 'content/writing/the-contact.md',
    quote: 'Thirty men ran across the deck and the ship nearly rolled over at anchor. Everyone watched. She sailed anyway.',
    summary:
      '1628 warship Vasa: Admiral Fleming ran the stability probe correctly and stopped it after three passes — yet no channel existed for the answer to alter the sailing order.',
    displacement:
      'Separated running a test from having a revisable channel: contact fails when authority cannot hear the return.',
    nextQuestion:
      'Where do you already have a clean diagnostic signal that still lacks a channel back into the decision?',
    keywords: ['vasa', 'contact', 'test', 'channel', 'probe', 'feedback', 'verifier', 'benchmark', 'authority'],
    guardEffects: {
      'explicit-boundaries': {
        verdict: 'illuminated',
        note: 'Separates observational verification (test passed/failed) from actuation/control authority.',
      },
    },
  },
  {
    id: 'the-curve',
    label: 'the curve',
    shortLabel: 'the curve',
    date: '2026-08-25',
    epoch: 'contact',
    layer: 'memory',
    statusTag: 'ESSAY',
    operator: 'access-control',
    siteHref: '/read/the-curve',
    repoPath: 'content/writing/the-curve.md',
    quote: 'Ninety-six years of British wages made a clean curve. It held until somebody tried to stand on it.',
    summary:
      '1958 Phillips curve: genuine out-of-sample predictive compression that fractured once policymakers treated an observational regularity as a control lever.',
    displacement:
      'Case witness for the exact dissociation Round 001 later proved formally: prediction does not license intervention or control.',
    nextQuestion:
      'Which empirical regularity or benchmark are you currently leaning on that will break the moment it becomes a target?',
    keywords: ['phillips', 'curve', 'goodhart', 'benchmark', 'prediction', 'control', 'intervention', 'regularity', 'regime'],
    guardEffects: {
      'explicit-boundaries': {
        verdict: 'illuminated',
        note: 'Observation and out-of-sample prediction held while control intervention broke the regime.',
      },
      'rule-out-rivals': {
        verdict: 'illuminated',
        note: 'Policy intervention exposed the hidden decision-rule mechanism beneath the historical fit.',
      },
    },
  },
  {
    id: 'seed-v0',
    label: 'frozen seed v0 (6-link thesis)',
    shortLabel: 'seed v0 thesis',
    date: '2026-09-11',
    epoch: 'contact',
    layer: 'memory',
    layerAfterFracture: 'withdrawn',
    statusTag: 'FROZEN SEED',
    statusTagAfterFracture: 'WITHDRAWN',
    operator: 'frontier-world',
    repoPath: 'fieldwork/seed.md',
    quote: 'Bounded learner → invariants → symmetries → compression → prediction & control → world answers.',
    summary:
      'The six-sentence starting chain frozen on Sep 11 as an experimental object for Fieldwork — still recited verbatim on the production six-doors homepage (/).',
    displacement:
      'Frozen untouched before Round 001 divergence so search could test it honestly.',
    displacementAfterFracture:
      'Withdrawn as active theory on Sep 13: four inferential links were withdrawn or scoped to conditional/methodological roles; preserved untouched as historical record.',
    nextQuestion:
      'Seeing that the production homepage (/) still recites this withdrawn six-link chain, what should replace a thesis-first front door?',
    keywords: ['seed', 'thesis', 'chain', 'bounded', 'invariants', 'symmetries', 'compression', 'geometry', 'unified'],
    guardEffects: {
      'relative-capacity': {
        verdict: 'fractured',
        note: 'Link 1 ("bounded → incomplete / invariant search") failed the 4-state finite counterexample.',
      },
      'explicit-boundaries': {
        verdict: 'fractured',
        note: 'Link 4 bundled compression → prediction & control as if one representation served both.',
      },
      'open-ontology': {
        verdict: 'fractured',
        note: 'Treated one unified inferential chain as a universal ontology before contact earned it.',
      },
    },
  },

  /* ── 03 · FRACTURE (Sep 13, 2026 — Round 001 Closeout) ── */
  {
    id: 'probe-boundedness',
    label: '4-state counterexample',
    shortLabel: 'boundedness failed',
    date: '2026-09-12',
    epoch: 'fracture',
    layer: 'memory',
    statusTag: 'FAILED CLAIM',
    operator: 'capacity-cut',
    repoPath: 'fieldwork/probes/boundedness-alone-does-not-imply-incompleteness.md',
    quote: 'Let X = {00, 01, 10, 11} and give a bounded learner a 2-bit register, sensor, and controller. Boundedness alone does not imply incompleteness.',
    summary:
      'First direct formal falsification of the working backbone: a finite bounded system can completely represent, observe, and visit a finite possibility space.',
    displacement:
      'Replaced bare "boundedness" with a strict relative-capacity guard (G1); prevented silent repair by quarantining the patched wording.',
    nextQuestion:
      'Where do we still smuggle "finite" in as an argument when the real question is capacity relative to the task space?',
    keywords: ['bounded', 'boundedness', 'counterexample', 'finite', 'incompleteness', 'capacity', 'failed'],
    guardEffects: {
      'relative-capacity': {
        verdict: 'illuminated',
        note: 'Directly established why relative capacity — not bare boundedness — is the load-bearing premise.',
      },
    },
  },
  {
    id: 'probe-vacuity',
    label: 'vacuity probes (accessibility & equivalence)',
    shortLabel: 'vacuity probes',
    date: '2026-09-12',
    epoch: 'fracture',
    layer: 'memory',
    statusTag: 'BAD DISCRIMINATOR',
    operator: 'preservation-equiv',
    repoPath: 'fieldwork/probes/equivalence-indexing-vacuity.md',
    quote: 'Any reachable subset can be encoded post hoc as a constraint; every equivalence relation can be trivially indexed by its own quotient labels.',
    summary:
      'Two formal vacuity proofs exposing how both "accessibility" and "indexed equivalence" become tautologies unless specified independently before seeing the outcome.',
    displacement:
      'Demoted two central backbone clauses from general claims to predeclaration guards (G2 & G3).',
    nextQuestion:
      'Which attractive explanation in your current reading can explain any outcome after the fact?',
    keywords: ['vacuity', 'accessibility', 'equivalence', 'quotient', 'post-hoc', 'tautology', 'discriminator', 'explanation'],
    guardEffects: {
      'independent-preservation': {
        verdict: 'illuminated',
        note: 'Proved preservation criteria must be fixed independently enough that rival partitions can fail.',
      },
      'rule-out-rivals': {
        verdict: 'illuminated',
        note: 'Exposed post-hoc mechanistic stories that rule out no abstract reachability pattern.',
      },
    },
  },
  {
    id: 'probe-dissociation',
    label: 'prediction / intervention / control',
    shortLabel: 'capability split',
    date: '2026-09-12',
    epoch: 'fracture',
    layer: 'commitment',
    statusTag: 'EARNED · NARROW',
    operator: 'access-control',
    repoPath: 'fieldwork/probes/prediction-intervention-control-dissociate.md',
    quote: 'Small deterministic systems separate perfect next-state prediction from intervention and target control.',
    summary:
      'Formal finite-state constructions proving that possessing one capability does not entail the others — the strongest substantive distinction surviving Round 001.',
    displacement:
      'Retained as a narrow, verified distinction (not a universal Geometry law), blocking automatic leaps from predictive fit to control.',
    nextQuestion:
      'In an AI system or consciousness model, which of prediction, intervention, or control is actually being demonstrated?',
    keywords: ['prediction', 'intervention', 'control', 'dissociation', 'capability', 'access', 'causal'],
    guardEffects: {
      'explicit-boundaries': {
        verdict: 'illuminated',
        note: 'Mechanical witness for keeping observation, prediction, intervention, and control separate.',
      },
    },
  },
  {
    id: 'probe-oja',
    label: 'Oja rule · learning without explicit error',
    shortLabel: 'Oja ambiguity',
    date: '2026-09-12',
    epoch: 'fracture',
    layer: 'memory',
    statusTag: 'AMBIGUOUS',
    operator: 'contact-verifier',
    repoPath: 'fieldwork/probes/learning-without-explicit-error.md',
    quote: 'w′ = w + η y (x − y w) needs no explicit teacher target or mismatch variable — yet broad optimization language can still call it implicit error.',
    summary:
      'First deliberately preserved ambiguous probe: exposed that "error" in Clause 6 collapses into vacuity if broadened to any adaptive difference.',
    displacement:
      'Left explicitly unresolved rather than patched via wordplay — preserving a live edge for future inquiry into unsupervised adaptation and awareness.',
    nextQuestion:
      'Can meaningful learning or subjective experience arise without an explicit error signal at all?',
    keywords: ['oja', 'learning', 'error', 'unsupervised', 'ambiguous', 'mismatch', 'adaptation', 'consciousness', 'experience'],
    guardEffects: {
      'rule-out-rivals': {
        verdict: 'fractured',
        note: 'Broadening "error" to any adaptive update strips the clause of discriminating power.',
      },
      'explicit-boundaries': {
        verdict: 'illuminated',
        note: 'Separates implementation-level variables from post-hoc optimization interpretations.',
      },
    },
  },
  {
    id: 'backbone-withdrawn',
    label: 'unified Geometry theory withdrawn',
    shortLabel: 'theory withdrawn',
    date: '2026-09-13',
    epoch: 'fracture',
    layer: 'withdrawn',
    statusTag: 'ROUND 001 CLOSE',
    operator: 'frontier-world',
    repoPath: 'fieldwork/synthesis/003-round-001-close.md',
    quote: 'Round 001 did not establish a general Geometry theory. It established a better standard for deciding when one has been earned.',
    summary:
      'Source-closed reconstruction 002 & Round 001 closeout: subtracted the unified general theory and working backbone, leaving a 5-part scoped toolkit and selective routing.',
    displacement:
      'Turning point of the entire repository: Geometry shifted from a theory to defend into an open research environment.',
    nextQuestion:
      'What opens up intellectually now that Geometry no longer has to be a unified theory of everything?',
    keywords: ['withdrawn', 'round 001', 'close', 'backbone', 'subtraction', 'theory', 'toolkit', 'reconstruction'],
    guardEffects: {
      'open-ontology': {
        verdict: 'illuminated',
        note: 'Refused forced unification; left ontology open and stopped without manufacturing a replacement claim.',
      },
    },
  },
  /* The 5 Earned Commitment Nodes */
  {
    id: 'guard-relative-capacity',
    label: 'G1 · relative capacity',
    shortLabel: 'G1 relative capacity',
    date: '2026-09-13',
    epoch: 'fracture',
    layer: 'commitment',
    statusTag: 'COMMITMENT · GUARD',
    operator: 'capacity-cut',
    repoPath: 'fieldwork/synthesis/003-round-001-close.md',
    quote: 'State relative capacity instead of invoking boundedness alone.',
    summary: 'Scoped inquiry guard #1 retained from Round 001. Not a universal law — a filter against vacuous finiteness arguments.',
    displacement: 'Replaces the failed universal boundedness clause with an explicit capacity-vs-space check.',
    nextQuestion: 'What exact capacity bottleneck separates the competing explanations in front of us?',
    keywords: ['capacity', 'boundedness', 'guard', 'relative', 'toolkit'],
    guardEffects: {
      'relative-capacity': { verdict: 'illuminated', note: 'Active commitment guard.' },
    },
  },
  {
    id: 'guard-independent-preservation',
    label: 'G2 · independent preservation',
    shortLabel: 'G2 preservation',
    date: '2026-09-13',
    epoch: 'fracture',
    layer: 'commitment',
    statusTag: 'COMMITMENT · GUARD',
    operator: 'preservation-equiv',
    repoPath: 'fieldwork/synthesis/003-round-001-close.md',
    quote: 'Predeclare what a representation or equivalence must preserve before selecting the partition.',
    summary: 'Scoped inquiry guard #2 retained from Round 001. Blocks quotient-class tautologies.',
    displacement: 'Turns "indexed equivalence" from an unfalsifiable slogan into a predeclaration discipline.',
    nextQuestion: 'If we change the preservation target up front, which alternative partition fails first?',
    keywords: ['preservation', 'equivalence', 'partition', 'invariant', 'representation', 'guard'],
    guardEffects: {
      'independent-preservation': { verdict: 'illuminated', note: 'Active commitment guard.' },
    },
  },
  {
    id: 'guard-rule-out-rivals',
    label: 'G3 · rule out rivals',
    shortLabel: 'G3 rule out rivals',
    date: '2026-09-13',
    epoch: 'fracture',
    layer: 'commitment',
    statusTag: 'COMMITMENT · GUARD',
    operator: 'contact-verifier',
    repoPath: 'fieldwork/synthesis/003-round-001-close.md',
    quote: 'Require mechanisms and explanations to rule out alternatives rather than fit outcomes after the fact.',
    summary: 'Scoped inquiry guard #3 retained from Round 001. Demands counterfactual bite.',
    displacement: 'Protects against post-hoc redescription masquerading as explanatory contact.',
    nextQuestion: 'What concrete observation or construction would force this explanation to fail?',
    keywords: ['rival', 'falsification', 'explanation', 'discriminator', 'mechanism', 'post-hoc', 'guard'],
    guardEffects: {
      'rule-out-rivals': { verdict: 'illuminated', note: 'Active commitment guard.' },
    },
  },
  {
    id: 'guard-explicit-boundaries',
    label: 'G4 · explicit boundaries',
    shortLabel: 'G4 boundaries',
    date: '2026-09-13',
    epoch: 'fracture',
    layer: 'commitment',
    statusTag: 'COMMITMENT · GUARD',
    operator: 'access-control',
    repoPath: 'fieldwork/synthesis/003-round-001-close.md',
    quote: 'Index claims by capability, explanatory level, system boundary, and verifier boundary.',
    summary: 'Scoped inquiry guard #4 retained from Round 001. Stops silent conflation across levels and measurement channels.',
    displacement: 'Carries the comparison-hygiene and capability-dissociation results forward as an active lens.',
    nextQuestion: 'Are the two sides of this debate actually disagreeing, or standing at different system or verifier boundaries?',
    keywords: ['boundary', 'level', 'verifier', 'capability', 'benchmark', 'consciousness', 'first-person', 'guard'],
    guardEffects: {
      'explicit-boundaries': { verdict: 'illuminated', note: 'Active commitment guard.' },
    },
  },
  {
    id: 'guard-open-ontology',
    label: 'G5 · open ontology',
    shortLabel: 'G5 open ontology',
    date: '2026-09-13',
    epoch: 'fracture',
    layer: 'commitment',
    statusTag: 'COMMITMENT · GUARD',
    operator: 'frontier-world',
    repoPath: 'fieldwork/synthesis/003-round-001-close.md',
    quote: 'Keep ontology open until contact discriminates alternatives.',
    summary: 'Scoped inquiry guard #5 retained from Round 001. Holds constructed, enacted, selected, discovered, or fundamental frames side by side without premature collapse.',
    displacement: 'Allows bold attractions like fundamental consciousness to be explored seriously without turning them into premature dogma.',
    nextQuestion: 'How do we explore an unfamiliar ontology deeply while refusing to promote it before contact earns it?',
    keywords: ['ontology', 'open', 'consciousness', 'fundamental', 'emergent', 'metaphysics', 'guard'],
    guardEffects: {
      'open-ontology': { verdict: 'illuminated', note: 'Active commitment guard.' },
    },
  },

  /* ── 04 · HORIZON (Sep 15 – Now) ── */
  {
    id: 'esc-001-buehler',
    label: '001 · Buehler recursive worlds',
    shortLabel: 'Buehler worlds',
    date: '2026-09-15',
    epoch: 'horizon',
    layer: 'memory',
    statusTag: 'ESCALATION 001',
    operator: 'frontier-world',
    repoPath: 'fieldwork/escalations/001-buehler-recursive-worlds.md',
    quote: 'Passive representation ≠ executable instrument ≠ persistent artifact environment ≠ representational regime transition.',
    summary:
      'Examined HierarchySwarm (128 agents, 1,318 experiments) and Wang & Buehler (2026): rejected "superintelligence" rhetoric while isolating how artifacts expand later agents’ reachable frontier.',
    displacement:
      'Reframed state-space change operationally — directly inspiring this observatory as an artifact that changes what becomes visible next.',
    nextQuestion:
      'When does building a new tool or observatory expand what can be asked, rather than merely accelerating search over existing questions?',
    keywords: ['buehler', 'instrument', 'artifact', 'world', 'recursive', 'frontier', 'benchmark', 'swarm', 'regime'],
    guardEffects: {
      'rule-out-rivals': {
        verdict: 'illuminated',
        note: 'Constructed a matched-budget discriminator separating frontier expansion from faster search.',
      },
      'explicit-boundaries': {
        verdict: 'illuminated',
        note: 'Separated numerical acceptance from physical validity (397/737 inputs had member length < width).',
      },
    },
  },
  {
    id: 'esc-002-dream-rsi',
    label: '002 · Dream-RSI replay worlds',
    shortLabel: 'Dream-RSI replay',
    date: '2026-09-18',
    epoch: 'horizon',
    layer: 'memory',
    statusTag: 'ESCALATION 002',
    operator: 'access-control',
    repoPath: 'fieldwork/escalations/002-dream-rsi-replay-worlds.md',
    quote: 'History as text ≠ training data ≠ replayable decision environment. Semantic guidance can over-constrain exploration.',
    summary:
      'Analyzed Zheng et al. (arXiv:2609.14858): frozen discovery trees reused as replay environments improve exploration policy with a fixed base model, but remain support-limited (not generative world models).',
    displacement:
      'Showed history can act as an executable environment — while warning that over-distilled guidance can shrink future search.',
    nextQuestion:
      'How can your past dead-ends serve as a replayable decision space without locking future exploration into old paths?',
    keywords: ['dream-rsi', 'replay', 'history', 'policy', 'memory', 'guidance', 'world', 'exploration', 'archive'],
    guardEffects: {
      'explicit-boundaries': {
        verdict: 'illuminated',
        note: 'Separates offline replay guarantees from online out-of-sample contact and total meta-cost.',
      },
      'open-ontology': {
        verdict: 'illuminated',
        note: 'Warns against retrofitting one scalar score onto ambiguous or failed historical outcomes.',
      },
    },
  },
  {
    id: 'esc-003-qft',
    label: '003 · QFT theory-space geometry',
    shortLabel: 'QFT theory spaces',
    date: '2026-09-29',
    epoch: 'horizon',
    layer: 'memory',
    statusTag: 'ESCALATION 003',
    operator: 'preservation-equiv',
    repoPath: 'fieldwork/escalations/003-qft-theory-space-geometry.md',
    quote: 'The object is not the tetrahedron alone, but primitive + gluing law + equivalence moves + preserved global object.',
    summary:
      'Reviewed Yamazaki (arXiv:2609.28210): domain-native technical control showing structure can live in transformations between non-isomorphic descriptions rather than one privileged picture.',
    displacement:
      'Directly motivates switching coordinate bases in this observatory — some relations only become visible under transformation.',
    nextQuestion:
      'What structure in your own work stays invisible until you force two non-isomorphic representations to agree on what they preserve?',
    keywords: ['qft', 'yamazaki', 'duality', 'gluing', 'tetrahedron', 'transformation', 'representation', 'basis', 'invariant'],
    guardEffects: {
      'independent-preservation': {
        verdict: 'illuminated',
        note: 'Coarse-graining and duality moves are licensed strictly by independently preserved global observables.',
      },
      'open-ontology': {
        verdict: 'illuminated',
        note: 'Refuses to generalize supersymmetric correspondences into a universal epistemic Geometry.',
      },
    },
  },
  {
    id: 'poss-consciousness',
    label: 'consciousness & subjective experience',
    shortLabel: 'consciousness?',
    date: 'live attraction',
    epoch: 'horizon',
    layer: 'possibility',
    statusTag: 'ATTRACTION · NOT A THESIS',
    operator: 'frontier-world',
    quote: 'What if subjective experience is not an epiphenomenal latecomer, or even fundamental — and what could ever discriminate that from emergentism?',
    summary:
      'Current magnetic intellectual attraction (explicitly NOT a new Geometry thesis): subjective experience, first-person access, and the hypothesis of fundamental consciousness.',
    displacement:
      'Unpromoted possibility on the horizon — waiting for native exploration, hostile rivals, and an honest check of whether any discriminator exists.',
    nextQuestion:
      'If consciousness were fundamental rather than emergent, what single observable or structural constraint would behave differently — and if none would, what kind of question is it?',
    keywords: ['consciousness', 'subjective', 'experience', 'qualia', 'fundamental', 'panpsychism', 'awareness', 'mind', 'phenomenal', 'first-person'],
    guardEffects: {
      'open-ontology': {
        verdict: 'illuminated',
        note: 'Held openly as a live attraction without promoting it into a thesis or dismissing it prematurely.',
      },
      'explicit-boundaries': {
        verdict: 'fractured',
        note: 'Forces an immediate split between first-person access, functional report, and third-person verifier boundaries.',
      },
      'rule-out-rivals': {
        verdict: 'fractured',
        note: 'Sharpest pressure point: what would rule out fundamental consciousness vs. emergent or illusionist accounts?',
      },
    },
  },
  {
    id: 'poss-observables',
    label: 'unprestatable observables',
    shortLabel: 'new observables?',
    date: 'open · inactive',
    epoch: 'horizon',
    layer: 'possibility',
    statusTag: 'OPEN POSSIBILITY',
    operator: 'capacity-cut',
    repoPath: 'fieldwork/branches/unprestatable-phase-space.md',
    quote: 'Does genuine novelty move inside a fixed state space, or introduce variables the earlier coordinate system could not even state?',
    summary:
      'Open inactive Round-001 branch (Longo, Montévil & Kauffman): whether biological, cognitive, or creative transitions change the observables themselves.',
    displacement:
      'Not an active backlog debt — available whenever a concrete case makes coordinate-change pressure consequential.',
    nextQuestion:
      'When you look back at a real turning point in your own thinking, did you find a better answer in the same coordinates or invent a new variable?',
    keywords: ['observables', 'phase space', 'unprestatable', 'novelty', 'coordinates', 'kauffman', 'regime', 'emergence'],
    guardEffects: {
      'relative-capacity': {
        verdict: 'illuminated',
        note: 'Presses on whether "possibility space" can even be sized in advance.',
      },
    },
  },
  {
    id: 'poss-composition',
    label: 'compositional seams',
    shortLabel: 'local → global?',
    date: 'open · inactive',
    epoch: 'horizon',
    layer: 'possibility',
    statusTag: 'OPEN POSSIBILITY',
    operator: 'access-control',
    repoPath: 'fieldwork/branches/compositional-security.md',
    quote: 'When do locally verified guarantees compose into system guarantees, and when does the seam create a new failure mode?',
    summary:
      'Open inactive branch connecting universal composability, multi-agent systems, and physical/software seams.',
    displacement:
      'Quiet bridge between Hyatt Regency ("the cut"), QFT gluing laws ("003"), and multi-agent architectures.',
    nextQuestion:
      'In multi-agent or human–AI work, which locally verified step silently breaks when composed into a longer chain?',
    keywords: ['composition', 'composability', 'local', 'global', 'seam', 'security', 'gluing', 'multi-agent'],
    guardEffects: {
      'independent-preservation': {
        verdict: 'illuminated',
        note: 'Compositional survival requires explicitly naming what invariants survive gluing.',
      },
    },
  },
];

export const STRUCTURAL_EDGES: StructuralEdge[] = [
  { id: 'e-bm-tc', from: 'bounded-me', to: 'the-container', kind: 'lineage', label: 'grounded in Apollo 1202', since: 'contact' },
  { id: 'e-ai-cut', from: 'allowed-ignorance', to: 'the-cut', kind: 'lineage', label: 'grounded in Hyatt 1981', since: 'contact' },
  { id: 'e-wa-ct', from: 'the-world-answers', to: 'the-contact', kind: 'lineage', label: 'grounded in Vasa 1628', since: 'contact' },
  { id: 'e-wa-c2', from: 'the-world-answers', to: 'canon-v2', kind: 'tension', label: 'inbreeding exposed', since: 'contact' },
  { id: 'e-c2-seed', from: 'canon-v2', to: 'seed-v0', kind: 'lineage', label: 'frozen for outside contact', since: 'contact' },
  { id: 'e-pb-seed', from: 'probe-boundedness', to: 'seed-v0', kind: 'fracture', label: '4-state counterexample', since: 'fracture' },
  { id: 'e-pv-seed', from: 'probe-vacuity', to: 'seed-v0', kind: 'fracture', label: 'post-hoc vacuity', since: 'fracture' },
  { id: 'e-seed-bw', from: 'seed-v0', to: 'backbone-withdrawn', kind: 'fracture', label: 'unified theory withdrawn', since: 'fracture' },
  { id: 'e-pb-g1', from: 'probe-boundedness', to: 'guard-relative-capacity', kind: 'lineage', label: 'distilled to G1', since: 'fracture' },
  { id: 'e-pv-g2', from: 'probe-vacuity', to: 'guard-independent-preservation', kind: 'lineage', label: 'distilled to G2', since: 'fracture' },
  { id: 'e-pv-g3', from: 'probe-vacuity', to: 'guard-rule-out-rivals', kind: 'lineage', label: 'distilled to G3', since: 'fracture' },
  { id: 'e-pd-g4', from: 'probe-dissociation', to: 'guard-explicit-boundaries', kind: 'lineage', label: 'distilled to G4', since: 'fracture' },
  { id: 'e-bw-g5', from: 'backbone-withdrawn', to: 'guard-open-ontology', kind: 'lineage', label: 'distilled to G5', since: 'fracture' },
  { id: 'e-cv-pd', from: 'the-curve', to: 'probe-dissociation', kind: 'lineage', label: 'formal witness', since: 'fracture' },
  { id: 'e-g1-b1', from: 'esc-001-buehler', to: 'poss-observables', kind: 'bridge', label: 'frontier expansion?', since: 'horizon' },
  { id: 'e-ma-e2', from: 'me-plus-ai', to: 'esc-002-dream-rsi', kind: 'bridge', label: 'loop vs. replay policy', since: 'horizon' },
  { id: 'e-cut-e3', from: 'the-cut', to: 'esc-003-qft', kind: 'bridge', label: 'gluing compatibility', since: 'horizon' },
  { id: 'e-oja-con', from: 'probe-oja', to: 'poss-consciousness', kind: 'tension', label: 'experience without error?', since: 'horizon' },
  { id: 'e-g5-con', from: 'guard-open-ontology', to: 'poss-consciousness', kind: 'bridge', label: 'held open, not thesis', since: 'horizon' },
  { id: 'e-e3-comp', from: 'esc-003-qft', to: 'poss-composition', kind: 'bridge', label: 'local moves vs. globals', since: 'horizon' },
];

export const PERTURBATION_PRESETS: PerturbationPreset[] = [
  {
    id: 'consciousness-fundamental',
    label: 'Consciousness as fundamental',
    badge: 'LIVE ATTRACTION · NOT A THESIS',
    prompt:
      'What if subjective experience is fundamental rather than an emergent latecomer of computation — and what could ever distinguish the two?',
    operator: 'frontier-world',
    relatedNodeIds: ['poss-consciousness', 'probe-oja', 'the-contact', 'guard-open-ontology', 'guard-explicit-boundaries'],
    triggeredGuards: ['open-ontology', 'explicit-boundaries', 'rule-out-rivals'],
    rivals: [
      'Fundamental / constitutive view: phenomenal experience is an irreducible feature of reality or certain physical structures, not reducible to third-person functional report.',
      'Emergent / functionalist rival: subjective experience arises from specific recursive information-processing or biological control architectures, and calling it fundamental adds no discriminating predictions.',
    ],
    question:
      'Is there any structural constraint, intervention, or limit case where "consciousness is fundamental" forbids something that computational emergence allows — or does the disagreement live at the boundary of third-person verifiers itself?',
    note: 'Treated strictly as a speculative perturbation in the Possibility layer — historical Memory and earned Commitments stay untouched.',
  },
  {
    id: 'benchmarks-redefine-explanation',
    label: 'Benchmarks redefine explanation',
    badge: 'SIMULATED PERTURBATION',
    prompt:
      'Does building an instrument or benchmark change what counts as a valid explanation, or only how cheaply we search?',
    operator: 'contact-verifier',
    relatedNodeIds: ['esc-001-buehler', 'the-curve', 'the-contact', 'guard-rule-out-rivals'],
    triggeredGuards: ['explicit-boundaries', 'rule-out-rivals', 'independent-preservation'],
    rivals: [
      'Normative-shift reading: new instruments introduce observables that redefine explanatory adequacy, while benchmarks quietly replace mechanistic validity with proxy compliance.',
      'Search-only rival: explanatory validity never changes; instruments and benchmarks only alter which failures become visible or cheap enough to test under finite compute.',
    ],
    question:
      'Can we point to one concrete case where a new instrument forced a field to reject a previously accepted explanation — versus one where a benchmark shrank explanation into score optimization?',
    note: 'Bridges Escalation 001 (Buehler instruments) with the Phillips-curve regime collapse in "the curve".',
  },
  {
    id: 'dead-ends-as-replay',
    label: 'Dead-ends as replay world',
    badge: 'SIMULATED PERTURBATION',
    prompt:
      'What happens if abandoned theories and failed probes are treated as an executable replay environment rather than an archive?',
    operator: 'access-control',
    relatedNodeIds: ['esc-002-dream-rsi', 'backbone-withdrawn', 'probe-boundedness', 'canon-v2'],
    triggeredGuards: ['explicit-boundaries', 'open-ontology'],
    rivals: [
      'Replay-leverage reading: re-running new ideas against structured past failures catches overclaiming faster than starting blind.',
      'Support-lock-in rival (Dream-RSI limit): replaying only recorded history biases future exploration toward the support of past mistakes and misses unvisited regions.',
    ],
    question:
      'How do we let Round 001’s failures sharpen future questions without letting past failures silently define the boundaries of what feels worth asking?',
    note: 'Applies Escalation 002 directly to Geometry’s own archive.',
  },
  {
    id: 'local-seams-break',
    label: 'Local guarantees fail at seams',
    badge: 'SIMULATED PERTURBATION',
    prompt:
      'When every component passes its local test yet the composed system fails, what is the missing mathematical or operational object?',
    operator: 'preservation-equiv',
    relatedNodeIds: ['the-cut', 'esc-003-qft', 'poss-composition', 'guard-independent-preservation'],
    triggeredGuards: ['independent-preservation', 'explicit-boundaries'],
    rivals: [
      'Gluing-law reading (QFT / Hyatt): local primitives only compose when an explicit compatibility condition preserves the global invariant across the seam.',
      'Boundary-misspecification rival: nothing mysterious failed to compose — the local specification simply omitted the shared coupling environment.',
    ],
    question:
      'In a multi-agent workflow you actually build, what is the equivalent of the Hyatt Regency box-beam nut — the unstated load crossing between two locally valid steps?',
    note: 'Links "the cut" (1981) with Yamazaki’s QFT gluing-law quadruple (Escalation 003).',
  },
];

export const ENCOUNTERS: EncounterItem[] = [
  {
    id: 'enc-homepage-tension',
    title: 'Your own front door still recites the withdrawn theory',
    kicker: 'SELF-REFERENTIAL DISPLACEMENT · REPO COLLISION',
    provenance: [
      {
        label: 'Production home (/)',
        nodeId: 'seed-v0',
        source: 'src/home/next/NextHome.tsx',
        fact: 'The live six-doors homepage uses the six lines of Thesis v0 as its primary navigation.',
      },
      {
        label: 'Round 001 Closeout',
        nodeId: 'backbone-withdrawn',
        source: 'fieldwork/synthesis/003-round-001-close.md',
        fact: 'On 2026-09-13, Fieldwork withdrew that exact six-link chain from active commitment.',
      },
    ],
    speculativeBridge:
      'Unverified agent observation: the most vivid proof of intellectual displacement in Geometry isn’t buried in fieldwork/ — it’s the gap between what toni.ltd/ still announces and what you now actually accept.',
    question:
      'When you eventually revisit toni.ltd’s public front door, should it hide that fracture, or let a visitor witness a mind changing in public?',
    focusNodeIds: ['seed-v0', 'backbone-withdrawn'],
    recommendedEpoch: 'fracture',
    recommendedBasis: 'trajectory',
    recommendedGuards: ['relative-capacity', 'open-ontology'],
  },
  {
    id: 'enc-oja-consciousness',
    title: 'The one ambiguous Round-001 probe collides with consciousness',
    kicker: 'UNRESOLVED EDGE × LIVE ATTRACTION',
    provenance: [
      {
        label: 'Oja unsupervised probe',
        nodeId: 'probe-oja',
        source: 'fieldwork/probes/learning-without-explicit-error.md',
        fact: 'Oja’s rule adapts cleanly without an explicit target mismatch; Round 001 kept the learning/error clause explicitly ambiguous.',
      },
      {
        label: 'Consciousness attraction',
        nodeId: 'poss-consciousness',
        source: 'Current live attraction (unpromoted)',
        fact: 'Subjective experience and whether consciousness could be fundamental is currently pulling attention.',
      },
    ],
    speculativeBridge:
      'Unverified agent hypothesis: predictive-processing models often tie subjective experience to prediction error — yet your own Oja probe already questioned whether "error" is real mechanism or post-hoc re-labeling.',
    question:
      'Does subjective experience require prediction-error mismatch to arise, or is "error-driven awareness" another place where a useful modeling metaphor gets mistaken for ontology?',
    focusNodeIds: ['probe-oja', 'poss-consciousness', 'guard-open-ontology'],
    recommendedEpoch: 'horizon',
    recommendedBasis: 'displacement',
    recommendedGuards: ['open-ontology', 'explicit-boundaries'],
  },
  {
    id: 'enc-vasa-dreamrsi',
    title: 'Admiral Fleming’s 3-pass roll test meets Dream-RSI replay',
    kicker: 'ESSAY MEMORY × ESCALATION 002',
    provenance: [
      {
        label: 'The Contact (Vasa, 1628)',
        nodeId: 'the-contact',
        source: 'content/writing/the-contact.md',
        fact: 'The 1628 stability test succeeded completely and was stopped after three passes — yet no authority channel changed the order to sail.',
      },
      {
        label: 'Dream-RSI (2026)',
        nodeId: 'esc-002-dream-rsi',
        source: 'fieldwork/escalations/002-dream-rsi-replay-worlds.md',
        fact: 'Offline replay guarantees non-degradation only inside recorded history; online redeployment is the actual out-of-sample contact.',
      },
    ],
    speculativeBridge:
      'Unverified agent hypothesis: both expose a double failure mode of "testing" — either the test never reaches the decision policy (Vasa), or the policy only improves inside the archive of past tests (Dream-RSI).',
    question:
      'In an eval-driven AI workflow, how do you distinguish an eval that actually changes online behavior from an eval that only certifies performance inside recorded support?',
    focusNodeIds: ['the-contact', 'esc-002-dream-rsi'],
    recommendedEpoch: 'horizon',
    recommendedBasis: 'operators',
    recommendedGuards: ['explicit-boundaries', 'rule-out-rivals'],
  },
  {
    id: 'enc-hyatt-qft',
    title: 'One rod becoming two × 2–3 Pachner moves in QFT',
    kicker: 'ESSAY MEMORY × ESCALATION 003',
    provenance: [
      {
        label: 'The Cut (Hyatt Regency, 1981)',
        nodeId: 'the-cut',
        source: 'content/writing/the-cut.md',
        fact: 'Replacing one continuous rod with two offset rods looked geometrically equivalent while doubling connection load.',
      },
      {
        label: 'QFT Theory-Space Geometry (2026)',
        nodeId: 'esc-003-qft',
        source: 'fieldwork/escalations/003-qft-theory-space-geometry.md',
        fact: 'Yamazaki shows two and three tetrahedra are equivalent presentations only under explicit gluing laws preserving global observables.',
      },
    ],
    speculativeBridge:
      'Unverified agent hypothesis: Hyatt Regency is a physical failed equivalence move — a local substitution performed without checking the gluing law of the global load invariant.',
    question:
      'When you refactor code, organizations, or arguments, what makes a local transformation a genuine equivalence move versus a hidden load-doubling cut?',
    focusNodeIds: ['the-cut', 'esc-003-qft', 'guard-independent-preservation'],
    recommendedEpoch: 'horizon',
    recommendedBasis: 'operators',
    recommendedGuards: ['independent-preservation'],
  },
  {
    id: 'enc-phillips-buehler',
    title: 'Standing on the Phillips curve vs. building a Buehler instrument',
    kicker: 'ESSAY MEMORY × ESCALATION 001',
    provenance: [
      {
        label: 'The Curve (1958)',
        nodeId: 'the-curve',
        source: 'content/writing/the-curve.md',
        fact: 'Ninety-six years of wage data compressed cleanly until policymakers treated the fit as an exploitable control lever.',
      },
      {
        label: 'Buehler Recursive Worlds (2026)',
        nodeId: 'esc-001-buehler',
        source: 'fieldwork/escalations/001-buehler-recursive-worlds.md',
        fact: 'Wang & Buehler distinguish search inside a fixed schema from building a new executable instrument that alters admissible operations.',
      },
    ],
    speculativeBridge:
      'Unverified agent hypothesis: both are regime shifts triggered by acting on a representation — one collapses a passive correlation, the other attempts to expand an active experimental frontier.',
    question:
      'What separates an intervention that destroys the regularity it stands on (Goodhart / Lucas) from an instrument that legitimately expands what can be discovered?',
    focusNodeIds: ['the-curve', 'esc-001-buehler'],
    recommendedEpoch: 'horizon',
    recommendedBasis: 'trajectory',
    recommendedGuards: ['explicit-boundaries', 'rule-out-rivals'],
  },
];
