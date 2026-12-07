import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BASES,
  COMMITMENT_GUARDS,
  ENCOUNTERS,
  EPOCHS,
  OBSERVATORY_NODES,
  PERTURBATION_PRESETS,
} from './data';
import {
  computeFieldPositions,
  evaluateGuards,
  getVisibleEdges,
  pickNextEncounter,
  runPerturbation,
  visibleNodesAtEpoch,
} from './engine';
import { EncounterSheet } from './EncounterSheet';
import { ObservatoryField } from './ObservatoryField';
import { PerturbBar } from './PerturbBar';
import { SpecimenDrawer } from './SpecimenDrawer';
import type { BasisId, EncounterItem, EpochId, GuardId, ObservatoryNode } from './types';
import './observatory.css';

function initialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem('toni-theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage failures.
  }
  return 'light';
}

export default function ObservatoryPage() {
  const [theme, setTheme] = useState<'light' | 'dark'>(initialTheme);
  const [epoch, setEpoch] = useState<EpochId>('horizon');
  const [basis, setBasis] = useState<BasisId>('trajectory');
  const [activeGuards, setActiveGuards] = useState<GuardId[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [highlightedIds, setHighlightedIds] = useState<Set<string>>(() => new Set());
  const [showBrief, setShowBrief] = useState(true);

  const [perturbOpen, setPerturbOpen] = useState(false);
  const [perturbPresetId, setPerturbPresetId] = useState<string | null>(null);
  const [perturbText, setPerturbText] = useState('');
  const [committedPerturbPrompt, setCommittedPerturbPrompt] = useState<string | null>(null);

  const [activeEncounter, setActiveEncounter] = useState<EncounterItem | null>(null);
  const [seenEncounters, setSeenEncounters] = useState<Set<string>>(() => new Set());
  const [liveStatus, setLiveStatus] = useState('');

  useEffect(() => {
    document.title = 'observatory · toni.ltd';
    document.documentElement.classList.toggle('obs-dark-doc', theme === 'dark');
    try {
      window.localStorage.setItem('toni-theme', theme);
    } catch {
      // Ignore storage failures.
    }
    return () => {
      document.documentElement.classList.remove('obs-dark-doc');
    };
  }, [theme]);

  const visibleNodes = useMemo(() => visibleNodesAtEpoch(OBSERVATORY_NODES, epoch), [epoch]);
  const visibleEdges = useMemo(() => getVisibleEdges(visibleNodes, epoch), [visibleNodes, epoch]);
  const positions = useMemo(
    () => computeFieldPositions(visibleNodes, epoch, basis),
    [visibleNodes, epoch, basis],
  );
  const guardEvals = useMemo(
    () => evaluateGuards(visibleNodes, activeGuards),
    [visibleNodes, activeGuards],
  );

  const perturbation = useMemo(() => {
    if (!committedPerturbPrompt && !perturbPresetId) return null;
    return runPerturbation(
      committedPerturbPrompt ?? '',
      perturbPresetId,
      visibleNodes,
      epoch,
      basis,
      activeGuards,
    );
  }, [committedPerturbPrompt, perturbPresetId, visibleNodes, epoch, basis, activeGuards]);

  const selectedNode = useMemo(
    () => (selectedId ? visibleNodes.find((n) => n.id === selectedId) ?? null : null),
    [selectedId, visibleNodes],
  );

  const currentEpochMeta = EPOCHS.find((e) => e.id === epoch) ?? EPOCHS[3]!;
  const currentBasisMeta = BASES.find((b) => b.id === basis) ?? BASES[0]!;
  const unseenCount = Math.max(0, ENCOUNTERS.length - seenEncounters.size);

  const toggleGuard = useCallback((id: GuardId) => {
    setActiveGuards((prev) => {
      const next = prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id];
      const meta = COMMITMENT_GUARDS.find((g) => g.id === id);
      setLiveStatus(
        next.includes(id)
          ? `Guard ${meta?.code} (${meta?.shortLabel}) enabled.`
          : `Guard ${meta?.code} (${meta?.shortLabel}) cleared.`,
      );
      return next;
    });
  }, []);

  const handleEpochChange = useCallback((nextEpoch: EpochId) => {
    setEpoch(nextEpoch);
    setHighlightedIds(new Set());
    const meta = EPOCHS.find((e) => e.id === nextEpoch);
    if (meta) {
      setLiveStatus(`Replay epoch ${meta.code} ${meta.label}: ${meta.force}.`);
    }
  }, []);

  const handleBasisChange = useCallback((nextBasis: BasisId) => {
    setBasis(nextBasis);
    const meta = BASES.find((b) => b.id === nextBasis);
    if (meta) {
      setLiveStatus(`Switched representation basis to ${meta.label}.`);
    }
  }, []);

  const openNextEncounter = useCallback(() => {
    const next = pickNextEncounter(ENCOUNTERS, seenEncounters, activeGuards);
    setActiveEncounter(next);
    setSeenEncounters((prev) => new Set(prev).add(next.id));
    setLiveStatus(`Encounter surfaced: ${next.title}`);
  }, [seenEncounters, activeGuards]);

  const handleAlignToEncounter = useCallback((enc: EncounterItem) => {
    setEpoch(enc.recommendedEpoch);
    setBasis(enc.recommendedBasis);
    setActiveGuards(enc.recommendedGuards);
    setHighlightedIds(new Set(enc.focusNodeIds));
    setSelectedId(enc.focusNodeIds[0] ?? null);
    setActiveEncounter(null);
    setLiveStatus(`Observatory aligned to ${enc.title}.`);
  }, []);

  const handleRunPreset = useCallback((presetId: string) => {
    const preset = PERTURBATION_PRESETS.find((p) => p.id === presetId);
    setPerturbOpen(true);
    setPerturbPresetId(presetId);
    setCommittedPerturbPrompt(preset?.prompt ?? null);
    setPerturbText(preset?.prompt ?? '');
    setHighlightedIds(new Set());
    setLiveStatus(`Perturbed possibility layer with ${preset?.label ?? presetId}.`);
  }, []);

  const handleRunCustomPerturb = useCallback((prompt: string) => {
    setPerturbOpen(true);
    setPerturbPresetId(null);
    setCommittedPerturbPrompt(prompt);
    setHighlightedIds(new Set());
    setLiveStatus('Simulated custom perturbation in possibility layer. Memory unchanged.');
  }, []);

  const handlePerturbFromNode = useCallback((node: ObservatoryNode) => {
    setPerturbOpen(true);
    setPerturbPresetId(null);
    setPerturbText(node.nextQuestion);
    setCommittedPerturbPrompt(node.nextQuestion);
    setSelectedId(null);
    setLiveStatus(`Perturbed possibility layer from ${node.label}.`);
  }, []);

  const handleClearPerturb = useCallback(() => {
    setPerturbPresetId(null);
    setCommittedPerturbPrompt(null);
    setPerturbText('');
    setLiveStatus('Cleared perturbation beacon.');
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        if (e.key === 'Escape') {
          target.blur();
          setPerturbOpen(false);
        }
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'Escape') {
        if (activeEncounter) setActiveEncounter(null);
        else if (selectedId) setSelectedId(null);
        else if (perturbOpen) setPerturbOpen(false);
        return;
      }
      if (e.key === '1') handleEpochChange('origin');
      else if (e.key === '2') handleEpochChange('contact');
      else if (e.key === '3') handleEpochChange('fracture');
      else if (e.key === '4') handleEpochChange('horizon');
      else if (e.key.toLowerCase() === 't') handleBasisChange('trajectory');
      else if (e.key.toLowerCase() === 'o') handleBasisChange('operators');
      else if (e.key.toLowerCase() === 'd') handleBasisChange('displacement');
      else if (e.key.toLowerCase() === 'p') setPerturbOpen((v) => !v);
      else if (e.key.toLowerCase() === 'e') openNextEncounter();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeEncounter, selectedId, perturbOpen, handleEpochChange, handleBasisChange, openNextEncounter]);

  return (
    <div className="obs-root" data-theme={theme}>
      <a href="#obs-main" className="obs-skip">
        Skip to observatory
      </a>

      <header className="obs-top">
        <div className="obs-top__left">
          <Link to="/" className="obs-brand">
            toni<span className="obs-brand__dot">.</span>ltd
          </Link>
          <span className="obs-slash" aria-hidden="true">
            /
          </span>
          <h1 className="obs-page-title">observatory</h1>
          <span className="obs-proto-pill">prototype</span>
        </div>

        <div className="obs-top__controls">
          <div className="obs-basis-dial" role="group" aria-label="Representational basis">
            {BASES.map((b) => (
              <button
                key={b.id}
                type="button"
                className={`obs-seg${basis === b.id ? ' obs-seg--active' : ''}`}
                aria-pressed={basis === b.id}
                onClick={() => handleBasisChange(b.id)}
                title={`${b.subtitle} (${b.keyHint})`}
              >
                {b.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`obs-action-btn${perturbOpen || perturbation ? ' obs-action-btn--active' : ''}`}
            aria-expanded={perturbOpen}
            onClick={() => setPerturbOpen((v) => !v)}
          >
            Perturb
          </button>

          <button
            type="button"
            className="obs-action-btn obs-action-btn--encounter"
            onClick={openNextEncounter}
          >
            {unseenCount > 0 && <span className="obs-pulse-dot" aria-hidden="true" />}
            Encounter
            <span className="obs-count">{unseenCount > 0 ? unseenCount : '↻'}</span>
          </button>

          <button
            type="button"
            className="obs-theme-btn"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} polarity`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} polarity`}
          >
            {theme === 'light' ? '◐' : '◑'}
          </button>
        </div>
      </header>

      <main id="obs-main" className="obs-main">
        {/* Compact dismissible Re-entry Orientation Whisper */}
        {showBrief ? (
          <section className="obs-whisper" aria-label="Re-entry bearings">
            <div className="obs-whisper__grid">
              <div>
                <span className="obs-kicker">Gravity · why you started</span>
                <p>
                  Separate owned understanding from fluent AI lookup —{' '}
                  <em>what remains when the source is closed</em>.
                </p>
              </div>
              <div>
                <span className="obs-kicker">Displacement · Sep 13</span>
                <p>
                  Round 001 withdrew the unified Geometry theory. Five scoped inquiry guards and
                  narrow capability dissociation survived.
                </p>
              </div>
              <div>
                <span className="obs-kicker">Expansion · open horizon</span>
                <p>
                  Three September escalations plus live attraction to consciousness — scrub time,
                  flip bases, or perturb without altering memory.
                </p>
              </div>
            </div>
            <button
              type="button"
              className="obs-whisper__hide"
              onClick={() => setShowBrief(false)}
              aria-label="Hide orientation whisper"
            >
              Hide
            </button>
          </section>
        ) : (
          <div className="obs-whisper-collapsed">
            <button type="button" className="obs-link-btn" onClick={() => setShowBrief(true)}>
              Show re-entry bearings
            </button>
          </div>
        )}

        {/* Temporal Replay Scrubber (Dream-RSI: history as executable replay) */}
        <section className="obs-replay-bar" aria-label="Temporal replay epochs">
          <div className="obs-epochs" role="tablist" aria-label="Replay epochs">
            {EPOCHS.map((ep) => {
              const isActive = ep.id === epoch;
              return (
                <button
                  key={ep.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`obs-epoch-btn${isActive ? ' obs-epoch-btn--active' : ''}`}
                  onClick={() => handleEpochChange(ep.id)}
                >
                  <span className="obs-epoch-btn__code">{ep.code}</span>
                  <span className="obs-epoch-btn__label">{ep.label}</span>
                  <span className="obs-epoch-btn__span">{ep.span}</span>
                </button>
              );
            })}
          </div>
          <div className="obs-replay-meta">
            <span className="obs-kicker">
              {currentEpochMeta.force} · {currentBasisMeta.inspiration}
            </span>
            <p className="obs-replay-summary">{currentEpochMeta.summary}</p>
          </div>
        </section>

        {/* Primary Optical Field + Floating Specimen Drawer */}
        <div className="obs-workspace">
          <ObservatoryField
            nodes={visibleNodes}
            edges={visibleEdges}
            positions={positions}
            epoch={epoch}
            basis={basis}
            selectedId={selectedId}
            highlightedIds={highlightedIds}
            activeGuards={activeGuards}
            guardEvals={guardEvals}
            perturbation={perturbation}
            onSelectNode={(id) => {
              setSelectedId((prev) => (prev === id ? null : id));
              setHighlightedIds(new Set());
            }}
            onSelectPerturbation={() => setPerturbOpen(true)}
          />

          {selectedNode && (
            <SpecimenDrawer
              node={selectedNode}
              epoch={epoch}
              activeGuards={activeGuards}
              guardEval={guardEvals[selectedNode.id]}
              onClose={() => setSelectedId(null)}
              onPerturbFromNode={handlePerturbFromNode}
            />
          )}
        </div>

        {/* Executable Commitment Guards Rail (Buehler: prior discoveries alter what becomes visible) */}
        <section className="obs-guards-bar" aria-label="Executable commitment guards">
          <div className="obs-guards-bar__head">
            <div className="obs-guards-bar__title">
              <span className="obs-kicker">Executable Commitment Guards (Round 001 Toolkit)</span>
              <span className="obs-guards-bar__hint">
                Toggle guards to evaluate historical memory and constrain perturbations
              </span>
            </div>
            {activeGuards.length > 0 && (
              <button
                type="button"
                className="obs-link-btn"
                onClick={() => {
                  setActiveGuards([]);
                  setLiveStatus('Cleared all active commitment guards.');
                }}
              >
                Clear ({activeGuards.length})
              </button>
            )}
          </div>

          <div className="obs-guards-list" role="group" aria-label="Commitment guard filters">
            {COMMITMENT_GUARDS.map((guard) => {
              const on = activeGuards.includes(guard.id);
              return (
                <button
                  key={guard.id}
                  type="button"
                  className={`obs-guard-chip${on ? ' obs-guard-chip--on' : ''}`}
                  aria-pressed={on}
                  onClick={() => toggleGuard(guard.id)}
                  title={guard.rule}
                >
                  <span className="obs-guard-chip__code">{guard.code}</span>
                  <span>{guard.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Perturbation Chamber */}
        <PerturbBar
          open={perturbOpen}
          result={perturbation}
          activePresetId={perturbPresetId}
          draftText={perturbText}
          onDraftChange={setPerturbText}
          onRunPreset={handleRunPreset}
          onRunCustom={handleRunCustomPerturb}
          onClear={handleClearPerturb}
          onClose={() => setPerturbOpen(false)}
          onInspectNode={(id) => setSelectedId(id)}
        />

        {/* Quiet Epistemic Legend & Departure Footer */}
        <footer className="obs-footer">
          <div className="obs-legend" aria-label="Epistemic layer legend">
            <span className="obs-legend__item">
              <span className="obs-swatch obs-swatch--memory" aria-hidden="true" />
              Memory (immutable)
            </span>
            <span className="obs-legend__item">
              <span className="obs-swatch obs-swatch--commitment" aria-hidden="true" />
              Commitment (earned)
            </span>
            <span className="obs-legend__item">
              <span className="obs-swatch obs-swatch--withdrawn" aria-hidden="true" />
              Withdrawn (preserved)
            </span>
            <span className="obs-legend__item">
              <span className="obs-swatch obs-swatch--possibility" aria-hidden="true" />
              Possibility (speculative)
            </span>
          </div>

          <div className="obs-footer__right">
            <span className="obs-shortcuts" aria-hidden="true">
              1–4 epochs · T/O/D basis · P perturb · E encounter
            </span>
            <Link to="/" className="obs-link-btn">
              Production home (/) →
            </Link>
          </div>
        </footer>
      </main>

      <EncounterSheet
        encounter={activeEncounter}
        seenCount={seenEncounters.size}
        totalCount={ENCOUNTERS.length}
        onClose={() => setActiveEncounter(null)}
        onNext={openNextEncounter}
        onAlignField={handleAlignToEncounter}
      />

      <div className="obs-sr-only" role="status" aria-live="polite">
        {liveStatus}
      </div>
    </div>
  );
}
