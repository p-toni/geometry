import { useEffect, useRef, useState } from 'react';
import { formatEncounterConversationSeed } from './engine';
import type { EncounterItem } from './types';

type Props = {
  encounter: EncounterItem | null;
  seenCount: number;
  totalCount: number;
  onClose: () => void;
  onNext: () => void;
  onAlignField: (encounter: EncounterItem) => void;
};

export function EncounterSheet({
  encounter,
  seenCount,
  totalCount,
  onClose,
  onNext,
  onAlignField,
}: Props) {
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (encounter) {
      closeRef.current?.focus();
    }
  }, [encounter]);

  if (!encounter) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatEncounterConversationSeed(encounter));
    } catch {
      // Ignore clipboard failures in restricted environments.
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="obs-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="obs-encounter-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="obs-modal">
        <div className="obs-modal__head">
          <div>
            <span className="obs-kicker">{encounter.kicker}</span>
            <span className="obs-modal__counter">
              {seenCount} / {totalCount}
            </span>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="obs-icon-btn"
            onClick={onClose}
            aria-label="Close encounter"
          >
            ✕
          </button>
        </div>

        <h2 id="obs-encounter-title" className="obs-modal__title">
          {encounter.title}
        </h2>

        <div className="obs-modal__block">
          <h3 className="obs-drawer__kicker">01 · Real Provenance (Memory)</h3>
          <ul className="obs-provenance-list">
            {encounter.provenance.map((p) => (
              <li key={p.source}>
                <div className="obs-provenance-list__top">
                  <strong>{p.label}</strong>
                  <code>{p.source}</code>
                </div>
                <p>{p.fact}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="obs-modal__block obs-modal__block--speculative">
          <h3 className="obs-drawer__kicker">02 · Speculative Bridge (Unverified Agent Hypothesis)</h3>
          <p>{encounter.speculativeBridge}</p>
        </div>

        <div className="obs-modal__block obs-modal__block--question">
          <h3 className="obs-drawer__kicker">03 · Question Worth Interrupting For</h3>
          <p className="obs-modal__question">{encounter.question}</p>
        </div>

        <div className="obs-modal__actions">
          <button
            type="button"
            className="obs-btn obs-btn--primary"
            onClick={() => onAlignField(encounter)}
          >
            Align observatory to this
          </button>
          <button type="button" className="obs-btn obs-btn--ghost" onClick={handleCopy}>
            {copied ? 'Copied seed ✓' : 'Copy for conversation'}
          </button>
          <button type="button" className="obs-btn obs-btn--ghost" onClick={onNext}>
            Another interruption →
          </button>
        </div>
      </div>
    </div>
  );
}
