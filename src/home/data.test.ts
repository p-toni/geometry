import { describe, expect, it } from 'vitest';
import {
  CURRENT_THESIS,
  CURRENT_THESIS_DATE,
  CURRENT_THESIS_STATUS,
  HISTORICAL_THESIS,
  HOME_PURPOSE,
  homePlay,
  homeWork,
  homeWorkHighlight,
  homeWorkSupport,
  homeWriting,
  proofLabel,
  writingNode,
} from './data';

describe('home data', () => {
  it('lists writing freshest first (rank, then date)', () => {
    const essays = homeWriting();
    // Floor is the live corpus after the 2026-08 retirement: three essays plus one note.
    expect(essays.length).toBeGreaterThanOrEqual(4);
    expect(essays[0]!.id).toBeTruthy();
    expect(essays[0]!.dek.length).toBeGreaterThan(0);
    // The invariant, not the current champion: rank ascending, then date descending.
    // Naming the expected first id makes this test lie the day a fresher essay lands.
    const ordered = essays.map((e) => writingNode(e.id)!);
    for (let i = 1; i < ordered.length; i++) {
      const prev = ordered[i - 1]!;
      const cur = ordered[i]!;
      expect(prev.rank).toBeLessThanOrEqual(cur.rank);
      if (prev.rank === cur.rank) {
        expect(Date.parse(prev.date)).toBeGreaterThanOrEqual(Date.parse(cur.date));
      }
    }
  });

  it('lists work and play from pool', () => {
    expect(homeWork().length).toBeGreaterThan(0);
    expect(homePlay().length).toBeGreaterThan(0);
  });

  it('lists the finished play door in order', () => {
    expect(homePlay().map((p) => p.id)).toEqual([
      'tsubuyaki',
      'lanterns',
      'fold',
    ]);
  });

  it('lists lanterns as a play sketch, not an outbound feed', () => {
    const item = homePlay().find((p) => p.id === 'lanterns');
    expect(item?.kind).toBe('sketch');
    expect(item?.href).toBeUndefined();
    expect(item?.dek.length).toBeGreaterThan(0);
  });

  it('keeps the play door on-site — no outbound rows', () => {
    expect(homePlay().every((p) => !p.href)).toBe(true);
  });

  it('lists every work item as a card, rank first', () => {
    const work = homeWork();
    expect(work.map((w) => w.id)).toEqual([
      'specter',
      'authored',
      'fiction',
      'greenfield',
      'human-responsibility-mapping',
      'synapse',
      'macroscopic',
      'wing',
      'geometry',
      'media-atlas',
      'codex-fieldwork',
      'the-loom',
      'spec-v1',
    ]);
    const specter = work[0]!;
    expect(specter.why?.length).toBeGreaterThan(0);
    expect(specter.spec.length).toBeGreaterThan(0);
    expect(work.every((w) => w.spec.length > 0)).toBe(true);
    const geometry = work.find((w) => w.id === 'geometry');
    expect(geometry?.proof).toMatch(/^https:\/\//);
  });

  it('highlights four work cards on the home', () => {
    expect(homeWorkHighlight().map((w) => w.id)).toEqual([
      'specter',
      'authored',
      'fiction',
      'greenfield',
    ]);
  });

  it('keeps organizational case studies in support, geometry as colophon', () => {
    expect(homeWorkSupport().map((w) => w.id)).toEqual([
      'human-responsibility-mapping',
      'synapse',
      'macroscopic',
      'wing',
    ]);
    expect(homeWorkHighlight().some((w) => w.id === 'geometry')).toBe(false);
    expect(homeWorkSupport().some((w) => w.id === 'geometry')).toBe(false);
  });

  it('gives highlight work a five-part spec', () => {
    for (const item of homeWorkHighlight()) {
      expect(item.problem?.length).toBeGreaterThan(0);
      expect(item.principle?.length).toBeGreaterThan(0);
      expect(item.solution?.length).toBeGreaterThan(0);
      expect(item.value?.length).toBeGreaterThan(0);
      expect(item.space).toMatch(/^[a-z-]+$/);
    }
  });

  it('labels proof URLs', () => {
    expect(proofLabel('https://github.com/p-toni/geometry')).toBe('p-toni/geometry');
    expect(proofLabel('https://toni.ltd/')).toBe('toni.ltd');
  });

  it('gives each writing node its own poster', () => {
    for (const item of homeWriting()) {
      expect(item.poster).toBe(`/visuals/${item.id}.jpg`);
    }
  });

  it('resolves writing PoolNode by id', () => {
    const node = writingNode('the-container');
    expect(node?.title).toMatch(/container/i);
    expect(node?.body.length).toBeGreaterThan(0);
  });

  it('returns null for non-writing ids', () => {
    expect(writingNode('geometry')).toBeNull();
    expect(writingNode('nope')).toBeNull();
  });

  it('carries the December 2026 purpose and provisional seven-line thesis verbatim', () => {
    expect(HOME_PURPOSE).toBe(
      'We understand not simply to know, but to become capable of discovering what we cannot yet imagine.',
    );
    expect(CURRENT_THESIS_DATE).toBe('December 2026');
    expect(CURRENT_THESIS_STATUS).toMatch(/provisional/i);
    expect(CURRENT_THESIS_STATUS).toMatch(/not a validated universal theory/i);
    expect(CURRENT_THESIS.map((p) => p.full)).toEqual([
      'A bounded learner cannot carry the whole world.',
      'It discovers structure.',
      'Compression allows it to carry more.',
      'Representation allows it to see differently.',
      'Construction allows it to reach further.',
      'Contact with reality transforms both its understanding and its instruments.',
      'What it understands changes what it can discover next.',
    ]);
  });

  it('preserves the previous August 2026 six-line thesis as historical material', () => {
    expect(HISTORICAL_THESIS.lines.map((l) => l.text)).toEqual([
      'A bounded learner cannot carry the whole world.',
      'So it searches for invariants.',
      'Invariants induce symmetries.',
      'Symmetries make compression possible.',
      'Compression makes prediction and control possible.',
      'Prediction and control only matter if the world is allowed to answer.',
    ]);
  });
});
