import { useState, type FormEvent } from 'react';
import { PERTURBATION_PRESETS } from './data';
import type { PerturbationResult } from './types';

type Props = {
  open: boolean;
  result: PerturbationResult | null;
  activePresetId: string | null;
  draftText: string;
  onDraftChange: (value: string) => void;
  onRunPreset: (presetId: string) => void;
  onRunCustom: (prompt: string) => void;
  onClear: () => void;
  onClose: () => void;
  onInspectNode: (nodeId: string) => void;
};

export function PerturbBar({
  open,
  result,
  activePresetId,
  draftText,
  onDraftChange,
  onRunPreset,
  onRunCustom,
  onClear,
  onClose,
  onInspectNode,
}: Props) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draftText.trim()) return;
    onRunCustom(draftText.trim());
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.conversationSeed);
    } catch {
      // Ignore clipboard failures in restricted contexts.
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="obs-perturb" aria-label="Perturbation chamber">
      <div className="obs-perturb__head">
        <div>
          <span className="obs-kicker">Perturb · Possibility Layer Only</span>
          <p className="obs-perturb__sub">
            Introduce an unfamiliar idea to see what in Memory collides with it and which Commitment
            guards press back. Historical memory is locked and unchanged.
          </p>
        </div>
        <div className="obs-perturb__head-actions">
          {result && (
            <button type="button" className="obs-btn obs-btn--ghost obs-btn--sm" onClick={onClear}>
              Clear beacon
            </button>
          )}
          <button
            type="button"
            className="obs-icon-btn"
            onClick={onClose}
            aria-label="Close perturbation panel"
          >
            ✕
          </button>
        </div>
      </div>

      <div className="obs-perturb__presets" role="group" aria-label="Curated perturbations">
        {PERTURBATION_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={`obs-preset${activePresetId === preset.id ? ' obs-preset--active' : ''}`}
            onClick={() => onRunPreset(preset.id)}
          >
            <span className="obs-preset__label">{preset.label}</span>
            {preset.id === 'consciousness-fundamental' && (
              <span className="obs-preset__tag">attraction</span>
            )}
          </button>
        ))}
      </div>

      <form className="obs-perturb__form" onSubmit={handleSubmit}>
        <label htmlFor="obs-perturb-input" className="obs-sr-only">
          Custom unfamiliar idea or question
        </label>
        <input
          id="obs-perturb-input"
          type="text"
          className="obs-perturb__input"
          value={draftText}
          onChange={(e) => onDraftChange(e.target.value)}
          placeholder="Drop any unfamiliar question or hypothesis to stress-test against Geometry..."
        />
        <button
          type="submit"
          className="obs-btn obs-btn--primary"
          disabled={!draftText.trim()}
        >
          Perturb field
        </button>
      </form>

      {result && (
        <div className="obs-perturb__result">
          <div className="obs-perturb__firewall">
            <span className="obs-badge obs-badge--possibility">{result.badge}</span>
            <span>Simulated in Possibility layer — Memory &amp; Commitments immutable.</span>
          </div>

          <div className="obs-perturb__grid">
            <div>
              <h3 className="obs-drawer__kicker">Collides with in Memory</h3>
              <ul className="obs-collision-list">
                {result.collidingNodes.map((c) => (
                  <li key={c.nodeId}>
                    <button
                      type="button"
                      className="obs-collision-btn"
                      onClick={() => onInspectNode(c.nodeId)}
                    >
                      <span className={`obs-dot obs-dot--${c.layer}`} aria-hidden="true" />
                      <span className="obs-collision-btn__title">{c.label}</span>
                      <span className="obs-collision-btn__meta">{c.layer}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="obs-drawer__kicker">Commitment Guards Triggered</h3>
              <ul className="obs-guard-pills">
                {result.triggeredGuards.map((g) => (
                  <li key={g.guardId}>
                    <strong>{g.shortLabel}</strong> — {g.pressure}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="obs-drawer__kicker">Live Rivals</h3>
              <ol className="obs-rivals">
                <li>{result.rivals[0]}</li>
                <li>{result.rivals[1]}</li>
              </ol>
            </div>
          </div>

          <div className="obs-perturb__footer">
            <div>
              <span className="obs-drawer__kicker">Sharpest next question</span>
              <p className="obs-perturb__question">{result.question}</p>
            </div>
            <button type="button" className="obs-btn obs-btn--primary" onClick={handleCopy}>
              {copied ? 'Copied seed ✓' : 'Copy for next conversation'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
