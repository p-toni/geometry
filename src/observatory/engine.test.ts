import { describe, expect, it } from 'vitest';
import {
  AGENT_INTERRUPTIONS,
  ARCHIVE_PLATES,
  COMMITMENT_GUARDS,
  CROSSINGS,
  NINE_INSTRUMENTS,
} from './data';
import {
  WORLD_STATES,
  computeBlinkDiff,
  distinguishableCount,
  evaluateCutLoad,
  evaluateDissociation,
  formatConversationSeed,
  isValidFieldNote,
  loadFieldNotes,
  pickNextCrossing,
  saveFieldNotes,
  scorePredictions,
  sensorReading,
} from './engine';
import type { FieldNote } from './types';

describe('living observatory v2 engine & epistemic integrity', () => {
  it('reproduces the 4-state boundedness counterexample across 0, 1, and 2 bits', () => {
    expect(WORLD_STATES).toEqual(['00', '01', '10', '11']);
    expect(sensorReading('10', 0)).toBe('∅');
    expect(sensorReading('10', 1)).toBe('1');
    expect(sensorReading('10', 2)).toBe('10');

    expect(distinguishableCount(0)).toBe(1);
    expect(distinguishableCount(1)).toBe(2);
    expect(distinguishableCount(2)).toBe(4);
  });

  it('separates prediction, intervention, and control mechanically in Probe 02', () => {
    expect(evaluateDissociation(false, false)).toMatchObject({
      canPredict: false,
      canIntervene: false,
      canControl: false,
    });
    expect(evaluateDissociation(true, false)).toMatchObject({
      canPredict: true,
      canIntervene: false,
      canControl: false,
    });
    expect(evaluateDissociation(false, true)).toMatchObject({
      canPredict: false,
      canIntervene: true,
      canControl: false,
    });
    expect(evaluateDissociation(true, true)).toMatchObject({
      canPredict: true,
      canIntervene: true,
      canControl: true,
    });
  });

  it('doubles connection load when swapping one rod for two in Probe 03', () => {
    expect(evaluateCutLoad(false).fourthFloorNutLoadMultiplier).toBe(1);
    expect(evaluateCutLoad(true).fourthFloorNutLoadMultiplier).toBe(2);
    expect(evaluateCutLoad(true).silhouetteUnchanged).toBe(true);
  });

  it('keeps Plates I-VI immutable, seals V and VI by default, and detects blink movement', () => {
    expect(ARCHIVE_PLATES.map((p) => p.id)).toEqual(['I', 'II', 'III', 'IV', 'V', 'VI']);
    const pIII = ARCHIVE_PLATES.find((p) => p.id === 'III')!;
    const pIV = ARCHIVE_PLATES.find((p) => p.id === 'IV')!;
    const pV = ARCHIVE_PLATES.find((p) => p.id === 'V')!;
    const pVI = ARCHIVE_PLATES.find((p) => p.id === 'VI')!;

    expect(pV.sealedByDefault).toBe(true);
    expect(pVI.sealedByDefault).toBe(true);
    expect(computeBlinkDiff(pIII, pIV).size).toBe(6);
    expect(computeBlinkDiff(pV, pVI).size).toBe(6);
    expect(pVI.newObject?.text).toBe('Consciousness may be fundamental.');
    expect(pVI.lines[5]?.register).toBe('possibility');
  });

  it('scores Plate IV sealed predictions accurately against Round 001 verdicts', () => {
    const score = scorePredictions({
      1: 'falls',
      2: 'falls',
      3: 'falls',
      4: 'narrows',
      5: 'narrows',
      6: 'unclear',
    });
    expect(score).toEqual({ marked: 6, matched: 6, total: 6 });
  });

  it('carries previous crossing forward and never mutates archive plates or guards', () => {
    const platesSnapshot = structuredClone(ARCHIVE_PLATES);
    const guardsSnapshot = structuredClone(COMMITMENT_GUARDS);
    const seen = new Set<string>();

    const first = pickNextCrossing('Consciousness may be fundamental.', 1, null, seen, []);
    seen.add(first.crossing.id);
    const second = pickNextCrossing(
      'Consciousness may be fundamental.',
      2,
      first.crossing.id,
      seen,
      [],
    );

    expect(second.crossing.id).not.toBe(first.crossing.id);
    expect(second.carried?.id).toBe(first.crossing.id);
    expect(ARCHIVE_PLATES).toEqual(platesSnapshot);
    expect(COMMITMENT_GUARDS).toEqual(guardsSnapshot);
  });

  it('persists and validates v2 FieldNotes round-trip in browser storage', () => {
    const store = new Map<string, string>();
    const mockStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    };

    const note: FieldNote = {
      id: 'note-1',
      savedAt: '2026-12-07',
      room: 'object',
      plateA: 'IV',
      plateB: 'V',
      probeId: 'boundedness',
      bits: 2,
      sensorOn: true,
      actuatorOn: false,
      rodSplit: true,
      objectText: 'Consciousness may be fundamental.',
      instrumentId: NINE_INSTRUMENTS[5]!.id,
      crossingId: CROSSINGS[0]!.id,
      carriedCrossingId: CROSSINGS[6]!.id,
      interruptionId: AGENT_INTERRUPTIONS[0]!.id,
      question: 'What observation could separate emergent and fundamental accounts?',
    };

    expect(isValidFieldNote(note)).toBe(true);
    expect(saveFieldNotes([note], mockStorage)).toBe(true);
    expect(loadFieldNotes(mockStorage)).toEqual([note]);

    const seed = formatConversationSeed({
      objectText: note.objectText,
      instrumentId: note.instrumentId,
      circledReading: NINE_INSTRUMENTS[5]!.readings[3]!,
      crossing: CROSSINGS[0]!,
      carried: CROSSINGS[6]!,
      interruption: AGENT_INTERRUPTIONS[0]!,
      question: note.question,
      probeId: note.probeId,
      bits: note.bits,
    });
    expect(seed).toContain('SPECULATIVE (Possibility layer — not a claim)');
    expect(seed).toContain('Agent interruption:');
  });
});
