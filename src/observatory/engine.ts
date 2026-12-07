import {
  ARCHIVE_PLATES,
  CROSSINGS,
  LAST_ESCALATION_ISO,
  NINE_INSTRUMENTS,
  PLATE_ORDER,
} from './data';
import type {
  AgentInterruption,
  ArchivePlate,
  CrossingItem,
  FieldNote,
  PlateId,
  PredictionMark,
  ProbeId,
} from './types';

export const WORLD_STATES = ['00', '01', '10', '11'] as const;
export const FIELD_NOTES_STORAGE_KEY = 'toni-observatory.v2.notes';

/** Computes whole days elapsed since the last Fieldwork escalation (2026-09-29). */
export function daysSinceLastEscalation(now: Date = new Date()): number {
  const then = new Date(`${LAST_ESCALATION_ISO}T12:00:00Z`).getTime();
  const diff = Math.floor((now.getTime() - then) / 86_400_000);
  return Math.max(0, diff);
}

/** Sensor prefix projection for the 4-state boundedness counterexample. */
export function sensorReading(state: string, bits: 0 | 1 | 2): string {
  return bits === 0 ? '∅' : state.slice(0, bits);
}

/** Number of distinguishable sensor equivalence classes for a given bit width. */
export function distinguishableCount(bits: 0 | 1 | 2): number {
  return new Set(WORLD_STATES.map((s) => sensorReading(s, bits))).size;
}

/**
 * Computes which slot positions (1..6) changed text or register between Plate A and Plate B.
 */
export function computeBlinkDiff(plateA: ArchivePlate, plateB: ArchivePlate): Set<number> {
  const moved = new Set<number>();
  for (let i = 0; i < 6; i += 1) {
    const a = plateA.lines[i];
    const b = plateB.lines[i];
    if (!a || !b || a.text !== b.text || a.register !== b.register) {
      moved.add(i + 1);
    }
  }
  return moved;
}

/** Evaluates Probe 02 (prediction / intervention / control dissociation). */
export function evaluateDissociation(sensorOn: boolean, actuatorOn: boolean) {
  const canPredict = sensorOn;
  const canIntervene = actuatorOn;
  const canControl = sensorOn && actuatorOn;
  let diagnosis = 'No sensor and no actuator: blind and unable to act.';
  if (sensorOn && !actuatorOn) {
    diagnosis =
      'Construction 1: perfect next-state prediction of x(t+1) = x(t), with zero intervention or target control.';
  } else if (!sensorOn && actuatorOn) {
    diagnosis =
      'Construction 2: actuator perturbs the state without observability, so intervention does not yield reliable target control.';
  } else if (sensorOn && actuatorOn) {
    diagnosis =
      'Both channels connected: observation and actuation together permit feedback control — only when both boundaries are present.';
  }
  return { canPredict, canIntervene, canControl, diagnosis };
}

/** Evaluates Probe 03 (Hyatt Regency 1981: one continuous rod vs. two offset rods). */
export function evaluateCutLoad(rodSplit: boolean) {
  return {
    silhouetteUnchanged: true,
    fourthFloorNutLoadMultiplier: rodSplit ? 2 : 1,
    summary: rodSplit
      ? 'Two offset rods: lobby silhouette looks identical, while the fourth-floor box-beam nut carries both walkways (2× load — 114 killed on 17 July 1981).'
      : 'One continuous rod: each fourth-floor nut carries only the fourth-floor walkway (1× design load); the second walkway hangs directly on the continuous rod.',
  };
}

/**
 * Deterministic path-dependent crossing selection (inspired by Codex + Dream-RSI):
 * prefers unseen crossings resonant with the current object text and sensor state,
 * returning both the next crossing and the carried previous crossing.
 */
export function pickNextCrossing(
  objectText: string,
  bits: 0 | 1 | 2,
  currentCrossingId: string | null,
  seenIds: ReadonlySet<string>,
  savedNotes: readonly FieldNote[],
): { crossing: CrossingItem; carried: CrossingItem | null } {
  const tokens = objectText
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 3);

  const unseen = CROSSINGS.filter((c) => !seenIds.has(c.id));
  const pool = unseen.length > 0 ? unseen : CROSSINGS.filter((c) => c.id !== currentCrossingId);
  const candidates = pool.length > 0 ? pool : CROSSINGS;

  const noteIds = new Set(savedNotes.map((n) => n.crossingId).filter(Boolean));
  const scored = [...candidates].sort((a, b) => {
    const score = (c: CrossingItem) => {
      let s = 0;
      for (const tok of tokens) {
        if (c.keywords.includes(tok)) s += 3;
        else if (c.body.toLowerCase().includes(tok) || c.name.toLowerCase().includes(tok)) s += 1;
      }
      if (!noteIds.has(c.id)) s += 2;
      // Gently rotate preference with sensor bits so manipulation shifts arrival order.
      if (bits === 2 && c.id === 'cr-qft') s += 1;
      if (bits === 0 && c.id === 'cr-experience') s += 1;
      return s;
    };
    return score(b) - score(a);
  });

  const next = scored[0]!;
  const carriedId = currentCrossingId ?? savedNotes[0]?.crossingId ?? null;
  const carried =
    carriedId && carriedId !== next.id
      ? CROSSINGS.find((c) => c.id === carriedId) ?? null
      : null;

  return { crossing: next, carried };
}

/** Checks whether a parsed localStorage entry is a valid v2 FieldNote. */
export function isValidFieldNote(value: unknown): value is FieldNote {
  if (!value || typeof value !== 'object') return false;
  const n = value as Partial<FieldNote>;
  const validRooms = n.room === 'blink' || n.room === 'probe' || n.room === 'object';
  const validPlates =
    typeof n.plateA === 'string' &&
    PLATE_ORDER.includes(n.plateA as PlateId) &&
    typeof n.plateB === 'string' &&
    PLATE_ORDER.includes(n.plateB as PlateId);
  const validProbe: boolean =
    n.probeId === 'boundedness' || n.probeId === 'dissociation' || n.probeId === 'cut';
  const validBits = n.bits === 0 || n.bits === 1 || n.bits === 2;
  return (
    typeof n.id === 'string' &&
    typeof n.savedAt === 'string' &&
    validRooms &&
    validPlates &&
    validProbe &&
    validBits &&
    typeof n.sensorOn === 'boolean' &&
    typeof n.actuatorOn === 'boolean' &&
    typeof n.rodSplit === 'boolean' &&
    typeof n.objectText === 'string' &&
    typeof n.instrumentId === 'string' &&
    typeof n.question === 'string' &&
    n.question.trim().length > 0
  );
}

export function loadFieldNotes(storage: Pick<Storage, 'getItem'> | null): FieldNote[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(FIELD_NOTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isValidFieldNote) : [];
  } catch {
    return [];
  }
}

export function saveFieldNotes(
  notes: readonly FieldNote[],
  storage: Pick<Storage, 'setItem'> | null,
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(FIELD_NOTES_STORAGE_KEY, JSON.stringify(notes));
    return true;
  } catch {
    return false;
  }
}

/** Counts how many of the user's Plate IV predictions match Round 001's actual verdict. */
export function scorePredictions(
  predictions: Partial<Record<number, PredictionMark>>,
): { marked: number; matched: number; total: number } {
  const plateIV = ARCHIVE_PLATES.find((p) => p.id === 'IV');
  const lines = plateIV?.lines ?? [];
  let marked = 0;
  let matched = 0;
  for (const line of lines) {
    const guess = predictions[line.slot];
    if (guess) {
      marked += 1;
      if (guess === line.actualVerdict) matched += 1;
    }
  }
  return { marked, matched, total: lines.length };
}

/** Formats a clean conversation seed strictly separating Memory, Commitment, and Possibility. */
export function formatConversationSeed(params: {
  objectText: string;
  instrumentId: string;
  circledReading: string | null;
  crossing: CrossingItem | null;
  carried: CrossingItem | null;
  interruption: AgentInterruption | null;
  question: string;
  probeId: ProbeId;
  bits: 0 | 1 | 2;
}): string {
  const lens = NINE_INSTRUMENTS.find((i) => i.id === params.instrumentId);
  const lines: string[] = [
    '[toni.ltd Living Observatory — Conversation Seed]',
    'Epistemic note: Memory & Commitments are verbatim from fieldwork @ 06c32da; the question below is SPECULATIVE (Possibility layer — not a claim).',
    '',
    `Object under inspection (Possibility): ${params.objectText}`,
  ];

  if (lens) {
    lines.push(
      `Instrument (${lens.register.toUpperCase()} · ${lens.code} ${lens.name}): ${lens.rule}`,
    );
    if (params.circledReading) {
      lines.push(`Circled reading (Speculative): ${params.circledReading}`);
    }
  }

  if (params.crossing) {
    lines.push(
      '',
      `Crossing anchor (${params.crossing.sourceLabel} · ${params.crossing.repoPath}): ${params.crossing.body}`,
    );
  }
  if (params.carried) {
    lines.push(`Carried prior crossing (${params.carried.name}): ${params.carried.ask}`);
  }
  if (params.interruption) {
    lines.push(
      '',
      `Agent interruption: ${params.interruption.title}`,
      ...params.interruption.provenance.map((p) => `- Memory (${p.source}): ${p.fact}`),
      `Speculative bridge (unverified): ${params.interruption.speculativeBridge}`,
    );
  }

  lines.push(
    '',
    `Probe context: ${params.probeId}${params.probeId === 'boundedness' ? ` (${params.bits}-bit sensor · ${distinguishableCount(params.bits)}/4 states distinguishable)` : ''}`,
    '',
    'Question to bring into foreground conversation:',
    params.question.trim(),
  );

  return lines.join('\n');
}
