import { describe, expect, it } from 'vitest';
import { ENCOUNTERS, OBSERVATORY_NODES } from './data';
import {
  FIELD_HEIGHT,
  FIELD_WIDTH,
  computeFieldPositions,
  effectiveLayer,
  evaluateGuards,
  pickNextEncounter,
  runPerturbation,
  visibleNodesAtEpoch,
} from './engine';
import type { BasisId, EpochId } from './types';

describe('observatory epistemic integrity', () => {
  it('replays seed-v0 transforming from memory into withdrawn at fracture', () => {
    const seed = OBSERVATORY_NODES.find((n) => n.id === 'seed-v0');
    expect(seed).toBeDefined();
    expect(effectiveLayer(seed!, 'contact')).toBe('memory');
    expect(effectiveLayer(seed!, 'fracture')).toBe('withdrawn');
    expect(effectiveLayer(seed!, 'horizon')).toBe('withdrawn');
  });

  it('progressively reveals nodes across epochs without hiding earlier memory', () => {
    const origin = visibleNodesAtEpoch(OBSERVATORY_NODES, 'origin');
    const contact = visibleNodesAtEpoch(OBSERVATORY_NODES, 'contact');
    const fracture = visibleNodesAtEpoch(OBSERVATORY_NODES, 'fracture');
    const horizon = visibleNodesAtEpoch(OBSERVATORY_NODES, 'horizon');

    expect(origin.length).toBe(5);
    expect(contact.length).toBeGreaterThan(origin.length);
    expect(fracture.length).toBeGreaterThan(contact.length);
    expect(horizon.length).toBe(OBSERVATORY_NODES.length);
    expect(horizon.some((n) => n.id === 'poss-consciousness' && n.layer === 'possibility')).toBe(
      true,
    );
  });

  it('never mutates historical memory or commitments during perturbations', () => {
    const before = structuredClone(OBSERVATORY_NODES);
    const visible = visibleNodesAtEpoch(OBSERVATORY_NODES, 'horizon');

    const presetResult = runPerturbation(
      '',
      'consciousness-fundamental',
      visible,
      'horizon',
      'trajectory',
      ['open-ontology'],
    );
    const customResult = runPerturbation(
      'What if attention capacity is a geometric boundary on consciousness?',
      null,
      visible,
      'horizon',
      'operators',
      ['relative-capacity', 'explicit-boundaries'],
    );

    expect(OBSERVATORY_NODES).toEqual(before);
    expect(presetResult.layer).toBe('possibility');
    expect(customResult.layer).toBe('possibility');
    expect(presetResult.conversationSeed).toContain('SPECULATIVE · NOT MEMORY · NOT COMMITMENT');
    expect(presetResult.triggeredGuards.map((g) => g.guardId)).toContain('open-ontology');
    expect(presetResult.triggeredGuards.map((g) => g.guardId)).toContain('explicit-boundaries');
    expect(customResult.collidingNodes.length).toBeGreaterThanOrEqual(2);
  });

  it('evaluates executable guards deterministically across nodes', () => {
    const evalCap = evaluateGuards(OBSERVATORY_NODES, ['relative-capacity']);
    expect(evalCap['seed-v0']?.verdict).toBe('fractured');
    expect(evalCap['the-container']?.verdict).toBe('illuminated');
    expect(evalCap['probe-boundedness']?.verdict).toBe('illuminated');

    const evalOpen = evaluateGuards(OBSERVATORY_NODES, ['open-ontology', 'explicit-boundaries']);
    expect(evalOpen['poss-consciousness']?.verdict).toBe('fractured');
    expect(evalOpen['backbone-withdrawn']?.verdict).toBe('illuminated');
  });

  it('keeps coordinates finite, in-bounds, and separated across all 3 bases and epochs', () => {
    const bases: BasisId[] = ['trajectory', 'operators', 'displacement'];
    const epochs: EpochId[] = ['origin', 'contact', 'fracture', 'horizon'];

    for (const basis of bases) {
      for (const epoch of epochs) {
        const visible = visibleNodesAtEpoch(OBSERVATORY_NODES, epoch);
        const positions = computeFieldPositions(visible, epoch, basis);
        const list = Object.values(positions);
        expect(list.length).toBe(visible.length);

        for (const p of list) {
          expect(Number.isFinite(p.x)).toBe(true);
          expect(Number.isFinite(p.y)).toBe(true);
          expect(p.x).toBeGreaterThanOrEqual(40);
          expect(p.x).toBeLessThanOrEqual(FIELD_WIDTH - 40);
          expect(p.y).toBeGreaterThanOrEqual(40);
          expect(p.y).toBeLessThanOrEqual(FIELD_HEIGHT - 30);
        }

        for (let i = 0; i < list.length; i += 1) {
          for (let j = i + 1; j < list.length; j += 1) {
            const dx = Math.abs(list[i]!.x - list[j]!.x);
            const dy = Math.abs(list[i]!.y - list[j]!.y);
            const boxOverlap = dx < 96 && dy < 44;
            expect(
              boxOverlap,
              `Label overlap in ${basis}/${epoch}: ${list[i]!.id} (${list[i]!.x},${list[i]!.y}) vs ${list[j]!.id} (${list[j]!.x},${list[j]!.y})`,
            ).toBe(false);
          }
        }
      }
    }
  });

  it('cycles encounters without repeating unseen interruptions', () => {
    const seen = new Set<string>();
    const picked: string[] = [];
    for (let i = 0; i < ENCOUNTERS.length; i += 1) {
      const next = pickNextEncounter(ENCOUNTERS, seen, []);
      picked.push(next.id);
      seen.add(next.id);
    }
    expect(new Set(picked).size).toBe(ENCOUNTERS.length);
  });
});
