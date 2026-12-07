import {
  COMMITMENT_GUARDS,
  EPOCH_ORDER,
  OBSERVATORY_NODES,
  OPERATOR_COLUMNS,
  PERTURBATION_PRESETS,
  STRUCTURAL_EDGES,
} from './data';
import type {
  BasisId,
  EncounterItem,
  EpistemicLayer,
  EpochId,
  GuardEvaluation,
  GuardId,
  NodePosition,
  ObservatoryNode,
  OperatorColumn,
  PerturbationResult,
  StructuralEdge,
} from './types';

export const FIELD_WIDTH = 1000;
export const FIELD_HEIGHT = 600;

export function epochIndex(epoch: EpochId): number {
  return EPOCH_ORDER.indexOf(epoch);
}

/** Returns the effective epistemic layer of a node at a given replay epoch. */
export function effectiveLayer(node: ObservatoryNode, epoch: EpochId): EpistemicLayer {
  if (node.layerAfterFracture && epochIndex(epoch) >= epochIndex('fracture')) {
    return node.layerAfterFracture;
  }
  return node.layer;
}

/** Returns the effective status badge of a node at a given replay epoch. */
export function effectiveStatusTag(node: ObservatoryNode, epoch: EpochId): string {
  if (node.statusTagAfterFracture && epochIndex(epoch) >= epochIndex('fracture')) {
    return node.statusTagAfterFracture;
  }
  return node.statusTag ?? effectiveLayer(node, epoch).toUpperCase();
}

/** Returns the effective displacement note of a node at a given replay epoch. */
export function effectiveDisplacement(node: ObservatoryNode, epoch: EpochId): string {
  if (node.displacementAfterFracture && epochIndex(epoch) >= epochIndex('fracture')) {
    return node.displacementAfterFracture;
  }
  return node.displacement;
}

/** Filters repository nodes visible at or before the chosen replay epoch. */
export function visibleNodesAtEpoch(
  nodes: readonly ObservatoryNode[],
  epoch: EpochId,
): ObservatoryNode[] {
  const maxIdx = epochIndex(epoch);
  return nodes.filter((node) => epochIndex(node.epoch) <= maxIdx);
}

/** Filters structural edges whose endpoints are both visible at the chosen epoch. */
export function visibleEdgesAtEpoch(
  edges: readonly StructuralEdge[],
  visibleIds: ReadonlySet<string>,
  epoch: EpochId,
): StructuralEdge[] {
  const maxIdx = epochIndex(epoch);
  return edges.filter(
    (edge) =>
      epochIndex(edge.since) <= maxIdx && visibleIds.has(edge.from) && visibleIds.has(edge.to),
  );
}

/** Deterministic trajectory coordinates (Time × Epistemic Elevation). */
const TRAJECTORY_COORDS: Record<string, { x: number; y: number }> = {
  // 01 Origin (Memory band)
  'bounded-me': { x: 108, y: 318 },
  'geometry-retrieval': { x: 206, y: 344 },
  'allowed-ignorance': { x: 108, y: 394 },
  'me-plus-ai': { x: 208, y: 422 },
  'the-world-answers': { x: 148, y: 472 },

  // 02 Contact (Memory band; seed-v0 shifts from datum to withdrawn trough at fracture)
  'canon-v2': { x: 314, y: 318 },
  'the-container': { x: 416, y: 334 },
  'the-cut': { x: 322, y: 392 },
  'the-contact': { x: 424, y: 408 },
  'the-curve': { x: 342, y: 468 },
  'seed-v0': { x: 410, y: 224 },

  // 03 Fracture (Probes + Withdrawn + 5 Commitment Guards)
  'probe-boundedness': { x: 526, y: 334 },
  'probe-vacuity': { x: 656, y: 358 },
  'probe-oja': { x: 572, y: 438 },
  'probe-dissociation': { x: 738, y: 252 },
  'backbone-withdrawn': { x: 634, y: 538 },

  'guard-relative-capacity': { x: 486, y: 186 },
  'guard-independent-preservation': { x: 612, y: 186 },
  'guard-rule-out-rivals': { x: 736, y: 186 },
  'guard-explicit-boundaries': { x: 500, y: 252 },
  'guard-open-ontology': { x: 622, y: 252 },

  // 04 Horizon (Escalations in Memory + Possibilities in upper sky)
  'esc-001-buehler': { x: 816, y: 330 },
  'esc-002-dream-rsi': { x: 912, y: 392 },
  'esc-003-qft': { x: 824, y: 458 },

  'poss-observables': { x: 774, y: 122 },
  'poss-consciousness': { x: 874, y: 88 },
  'poss-composition': { x: 918, y: 158 },
};

const OPERATOR_X: Record<OperatorColumn, number> = {
  'capacity-cut': 118,
  'preservation-equiv': 308,
  'access-control': 500,
  'contact-verifier': 692,
  'frontier-world': 882,
};

const LAYER_ORDER: Record<EpistemicLayer, number> = {
  possibility: 0,
  commitment: 1,
  memory: 2,
  withdrawn: 3,
};

/** Hand-balanced radial coordinates for the Displacement basis (zero label collisions). */
const DISPLACEMENT_COORDS: Record<string, { x: number; y: number }> = {
  // Inner shell — 5 Origin nodes around Founding Gravity center (500, 310)
  'bounded-me': { x: 404, y: 248 },
  'geometry-retrieval': { x: 604, y: 248 },
  'allowed-ignorance': { x: 382, y: 344 },
  'me-plus-ai': { x: 618, y: 344 },
  'the-world-answers': { x: 500, y: 394 },

  // Middle shell — Contact essays & Round 001 probes / withdrawn thesis
  'canon-v2': { x: 264, y: 214 },
  'the-container': { x: 350, y: 162 },
  'the-cut': { x: 238, y: 294 },
  'the-contact': { x: 248, y: 382 },
  'the-curve': { x: 326, y: 446 },
  'seed-v0': { x: 438, y: 472 },
  'backbone-withdrawn': { x: 580, y: 472 },
  'probe-boundedness': { x: 696, y: 442 },
  'probe-vacuity': { x: 754, y: 374 },
  'probe-oja': { x: 758, y: 288 },

  // Commitment azimuth shell — 5 Guards + narrow capability dissociation
  'guard-relative-capacity': { x: 146, y: 166 },
  'guard-independent-preservation': { x: 656, y: 162 },
  'guard-rule-out-rivals': { x: 774, y: 204 },
  'guard-explicit-boundaries': { x: 122, y: 346 },
  'guard-open-ontology': { x: 196, y: 486 },
  'probe-dissociation': { x: 850, y: 442 },

  // Outer Horizon — Post-Round-001 Escalations & Possibility Attractions (clear of 12 o'clock beacon)
  'esc-001-buehler': { x: 318, y: 92 },
  'esc-002-dream-rsi': { x: 108, y: 254 },
  'esc-003-qft': { x: 344, y: 546 },
  'poss-observables': { x: 682, y: 92 },
  'poss-consciousness': { x: 882, y: 150 },
  'poss-composition': { x: 886, y: 318 },
};

/**
 * Computes clean, non-overlapping orthographic coordinates for all visible nodes
 * under the chosen representational basis and replay epoch.
 */
export function computeFieldPositions(
  nodes: readonly ObservatoryNode[],
  epoch: EpochId,
  basis: BasisId,
): Record<string, NodePosition> {
  const result: Record<string, NodePosition> = {};

  if (basis === 'trajectory') {
    for (const node of nodes) {
      const base = TRAJECTORY_COORDS[node.id] ?? { x: 500, y: 300 };
      if (node.id === 'seed-v0' && epochIndex(epoch) >= epochIndex('fracture')) {
        // Seed visibly falls out of the active datum into the withdrawn trough on Sep 13.
        result[node.id] = { id: node.id, x: 446, y: 538 };
      } else {
        result[node.id] = { id: node.id, x: base.x, y: base.y };
      }
    }
    return result;
  }

  if (basis === 'operators') {
    const byColumn = new Map<OperatorColumn, ObservatoryNode[]>();
    for (const col of OPERATOR_COLUMNS) {
      byColumn.set(col.id, []);
    }
    for (const node of nodes) {
      byColumn.get(node.operator)?.push(node);
    }

    for (const col of OPERATOR_COLUMNS) {
      const list = byColumn.get(col.id) ?? [];
      list.sort((a, b) => {
        const la = LAYER_ORDER[effectiveLayer(a, epoch)];
        const lb = LAYER_ORDER[effectiveLayer(b, epoch)];
        if (la !== lb) return la - lb;
        return epochIndex(a.epoch) - epochIndex(b.epoch);
      });

      const count = list.length;
      const top = 112;
      const bottom = 528;
      const span = bottom - top;
      const step = count > 1 ? span / (count - 1) : 0;

      list.forEach((node, idx) => {
        const jitter = count >= 5 ? (idx % 2 === 0 ? -34 : 34) : count >= 4 ? (idx % 2 === 0 ? -24 : 24) : 0;
        const x = OPERATOR_X[col.id] + jitter;
        const y = count === 1 ? 310 : Math.round(top + idx * step);
        result[node.id] = { id: node.id, x, y };
      });
    }
    return result;
  }

  // Basis: 'displacement' — concentric shells around the founding question.
  for (const node of nodes) {
    const pos = DISPLACEMENT_COORDS[node.id] ?? { x: 500, y: 308 };
    result[node.id] = { id: node.id, x: pos.x, y: pos.y };
  }

  return result;
}

/**
 * Evaluates every node against the currently active executable Commitment Guards.
 * Pure function — never mutates node memory or commitments.
 */
export function evaluateGuards(
  nodes: readonly ObservatoryNode[],
  activeGuards: readonly GuardId[],
): Record<string, GuardEvaluation> {
  const out: Record<string, GuardEvaluation> = {};

  for (const node of nodes) {
    const reasons: GuardEvaluation['reasons'] = [];
    for (const guardId of activeGuards) {
      const effect = node.guardEffects[guardId];
      if (effect) {
        reasons.push({ guardId, verdict: effect.verdict, note: effect.note });
      }
    }

    let verdict: GuardEvaluation['verdict'] = 'neutral';
    if (reasons.some((r) => r.verdict === 'fractured')) {
      verdict = 'fractured';
    } else if (reasons.some((r) => r.verdict === 'illuminated')) {
      verdict = 'illuminated';
    }
    out[node.id] = { verdict, reasons };
  }

  return out;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3);
}

function beaconCoordsForBasis(basis: BasisId, operator: OperatorColumn): { x: number; y: number } {
  if (basis === 'trajectory') {
    return { x: 640, y: 66 };
  }
  if (basis === 'operators') {
    return { x: OPERATOR_X[operator], y: 58 };
  }
  return { x: 500, y: 46 };
}

/**
 * Projects a speculative perturbation into the Possibility layer without altering
 * historical Memory or earned Commitments.
 */
export function runPerturbation(
  rawPrompt: string,
  presetId: string | null,
  visibleNodes: readonly ObservatoryNode[],
  epoch: EpochId,
  basis: BasisId,
  activeGuards: readonly GuardId[],
): PerturbationResult {
  const trimmed = rawPrompt.trim();
  const preset = presetId ? PERTURBATION_PRESETS.find((p) => p.id === presetId) ?? null : null;
  const promptText = trimmed || preset?.prompt || 'What changes if we test this outside our current vocabulary?';

  const visibleById = new Map(visibleNodes.map((n) => [n.id, n]));
  const tokens = tokenize(promptText);

  let chosenNodes: ObservatoryNode[] = [];

  if (preset && (!trimmed || trimmed === preset.prompt)) {
    chosenNodes = preset.relatedNodeIds
      .map((id) => visibleById.get(id) ?? OBSERVATORY_NODES.find((n) => n.id === id))
      .filter((n): n is ObservatoryNode => Boolean(n))
      .slice(0, 4);
  } else {
    const scored = visibleNodes
      .map((node) => {
        const haystack = `${node.label} ${node.quote} ${node.summary} ${node.keywords.join(' ')}`.toLowerCase();
        let score = 0;
        for (const tok of tokens) {
          if (node.keywords.includes(tok)) score += 3;
          else if (haystack.includes(tok)) score += 1;
        }
        return { node, score };
      })
      .sort((a, b) => b.score - a.score);

    const matched = scored.filter((item) => item.score > 0).slice(0, 4).map((item) => item.node);
    chosenNodes =
      matched.length >= 2
        ? matched
        : [
            ...matched,
            ...(['the-contact', 'backbone-withdrawn', 'esc-001-buehler']
              .map((id) => visibleById.get(id) ?? OBSERVATORY_NODES.find((n) => n.id === id))
              .filter((n): n is ObservatoryNode => n !== undefined && !matched.some((m) => m.id === n.id))),
          ].slice(0, 3);
  }

  const primaryOperator: OperatorColumn = preset?.operator ?? chosenNodes[0]?.operator ?? 'frontier-world';

  // Triggered guards: combine preset/inferred guards with whatever guards Toni currently turned ON.
  const inferredGuardIds = new Set<GuardId>(activeGuards);
  if (preset) {
    preset.triggeredGuards.forEach((g) => inferredGuardIds.add(g));
  } else {
    inferredGuardIds.add('rule-out-rivals');
    inferredGuardIds.add('explicit-boundaries');
    if (tokens.some((t) => ['conscious', 'consciousness', 'mind', 'fundamental', 'ontology', 'reality', 'subjective', 'experience'].includes(t))) {
      inferredGuardIds.add('open-ontology');
    }
    if (tokens.some((t) => ['capacity', 'limit', 'bounded', 'budget', 'memory', 'attention'].includes(t))) {
      inferredGuardIds.add('relative-capacity');
    }
    if (tokens.some((t) => ['preserve', 'invariant', 'equivalence', 'cut', 'compression', 'gluing', 'compose'].includes(t))) {
      inferredGuardIds.add('independent-preservation');
    }
  }

  const triggeredGuards = COMMITMENT_GUARDS.filter((g) => inferredGuardIds.has(g.id)).map((g) => ({
    guardId: g.id,
    shortLabel: `${g.code} · ${g.shortLabel}`,
    pressure: g.rule,
  }));

  const collidingNodes = chosenNodes.map((node) => ({
    nodeId: node.id,
    label: node.label,
    layer: effectiveLayer(node, epoch),
    reason: node.quote,
  }));

  const rivals: [string, string] = preset
    ? preset.rivals
    : [
        `Mechanism-expansion reading: "${promptText}" points to a genuine structural distinction or observable not captured by our current framing.`,
        `Redescription rival: the apparent novelty vanishes once capability, system boundary, and verifier channel are stated explicitly in native domain terms.`,
      ];

  const question =
    preset?.question ??
    `What concrete case, intervention, or limit would force "${promptText}" to fail against its strongest rival — without borrowing Geometry vocabulary?`;

  const label = preset
    ? preset.label
    : promptText.length > 34
      ? `${promptText.slice(0, 31).trim()}…`
      : promptText;

  const badge = preset?.badge ?? 'SIMULATED PERTURBATION · UNVERIFIED';
  const coords = beaconCoordsForBasis(basis, primaryOperator);

  const conversationSeed = [
    `[Observatory Perturbation — SPECULATIVE · NOT MEMORY · NOT COMMITMENT]`,
    `Prompt: ${promptText}`,
    ``,
    `Colliding Memory / Archive Anchors:`,
    ...collidingNodes.map((c) => `- ${c.label} (${c.layer}): ${c.reason}`),
    ``,
    `Active Commitment Guards (Round-001 Toolkit):`,
    ...triggeredGuards.map((g) => `- ${g.shortLabel}: ${g.pressure}`),
    ``,
    `Live Rivals:`,
    `1. ${rivals[0]}`,
    `2. ${rivals[1]}`,
    ``,
    `Question to bring into conversation:`,
    question,
  ].join('\n');

  return {
    id: preset ? `perturb-${preset.id}` : 'perturb-custom',
    prompt: promptText,
    label,
    badge,
    layer: 'possibility',
    x: coords.x,
    y: coords.y,
    collidingNodes,
    triggeredGuards,
    rivals,
    question,
    conversationSeed,
  };
}

/** Formats a clean conversation seed for any node on the observatory. */
export function formatNodeConversationSeed(
  node: ObservatoryNode,
  epoch: EpochId,
  activeGuards: readonly GuardId[],
): string {
  const layer = effectiveLayer(node, epoch);
  const tag = effectiveStatusTag(node, epoch);
  const guardNotes = activeGuards
    .map((id) => {
      const g = COMMITMENT_GUARDS.find((item) => item.id === id);
      const eff = node.guardEffects[id];
      return g && eff ? `- ${g.code} ${g.shortLabel} (${eff.verdict}): ${eff.note}` : null;
    })
    .filter((line): line is string => Boolean(line));

  return [
    `[Observatory Anchor — ${layer.toUpperCase()} · ${tag}]`,
    `Item: ${node.label} (${node.date})${node.repoPath ? ` — ${node.repoPath}` : ''}`,
    `Core line: "${node.quote}"`,
    `Displacement: ${effectiveDisplacement(node, epoch)}`,
    ...(guardNotes.length > 0 ? ['', 'Active Guard Readings:', ...guardNotes] : []),
    '',
    `Question to explore (foreground conversation, no ceremony):`,
    node.nextQuestion,
  ].join('\n');
}

/** Formats an agent encounter into a copyable conversation seed preserving provenance vs. speculation. */
export function formatEncounterConversationSeed(encounter: EncounterItem): string {
  return [
    `[Observatory Encounter — AGENT INTERRUPTION]`,
    `${encounter.title}`,
    ``,
    `Real Provenance (Memory):`,
    ...encounter.provenance.map((p) => `- ${p.label} (${p.source}): ${p.fact}`),
    ``,
    `Speculative Bridge (Unverified Agent Hypothesis):`,
    encounter.speculativeBridge,
    ``,
    `Question to explore:`,
    encounter.question,
  ].join('\n');
}

/** Picks the next unseen encounter, cycling cleanly once all have been inspected. */
export function pickNextEncounter(
  encounters: readonly EncounterItem[],
  seenIds: ReadonlySet<string>,
  activeGuards: readonly GuardId[],
): EncounterItem {
  const unseen = encounters.filter((e) => !seenIds.has(e.id));
  const pool = unseen.length > 0 ? unseen : encounters;
  if (activeGuards.length === 0) {
    return pool[0]!;
  }
  const scored = [...pool].sort((a, b) => {
    const aOverlap = a.recommendedGuards.filter((g) => activeGuards.includes(g)).length;
    const bOverlap = b.recommendedGuards.filter((g) => activeGuards.includes(g)).length;
    return bOverlap - aOverlap;
  });
  return scored[0]!;
}

/** Helper returning all structural edges visible at a given epoch. */
export function getVisibleEdges(visibleNodes: readonly ObservatoryNode[], epoch: EpochId): StructuralEdge[] {
  const ids = new Set(visibleNodes.map((n) => n.id));
  return visibleEdgesAtEpoch(STRUCTURAL_EDGES, ids, epoch);
}
