import { useState } from 'react';
import { Link } from 'react-router-dom';
import { COMMITMENT_GUARDS, REPO_BLOB_BASE } from './data';
import {
  effectiveDisplacement,
  effectiveLayer,
  effectiveStatusTag,
  formatNodeConversationSeed,
} from './engine';
import type { EpochId, GuardEvaluation, GuardId, ObservatoryNode } from './types';

type Props = {
  node: ObservatoryNode;
  epoch: EpochId;
  activeGuards: readonly GuardId[];
  guardEval?: GuardEvaluation;
  onClose: () => void;
  onPerturbFromNode: (node: ObservatoryNode) => void;
};

const LAYER_DESC: Record<string, string> = {
  memory: 'Immutable historical record from the repository.',
  commitment: 'Earned scoped commitment — retained after Round 001 subtraction.',
  withdrawn: 'Explicitly withdrawn from active theory; preserved so displacement stays visible.',
  possibility: 'Unpromoted attraction or open question — not a Geometry thesis.',
};

export function SpecimenDrawer({
  node,
  epoch,
  activeGuards,
  guardEval,
  onClose,
  onPerturbFromNode,
}: Props) {
  const [copied, setCopied] = useState(false);

  const layer = effectiveLayer(node, epoch);
  const tag = effectiveStatusTag(node, epoch);
  const displacement = effectiveDisplacement(node, epoch);

  const handleCopy = async () => {
    const text = formatNodeConversationSeed(node, epoch, activeGuards);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for restricted clipboard contexts.
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <aside className="obs-drawer" aria-label={`Inspect ${node.label}`}>
      <div className="obs-drawer__head">
        <div className="obs-drawer__badges">
          <span className={`obs-badge obs-badge--${layer}`}>{layer}</span>
          <span className="obs-badge obs-badge--meta">{tag}</span>
          <span className="obs-drawer__date">{node.date}</span>
        </div>
        <button
          type="button"
          className="obs-icon-btn"
          onClick={onClose}
          aria-label="Close specimen panel"
        >
          ✕
        </button>
      </div>

      <h2 className="obs-drawer__title">{node.label}</h2>
      <p className="obs-drawer__layer-note">{LAYER_DESC[layer]}</p>

      <blockquote className="obs-drawer__quote">“{node.quote}”</blockquote>

      <div className="obs-drawer__section">
        <h3 className="obs-drawer__kicker">Context</h3>
        <p className="obs-drawer__body">{node.summary}</p>
      </div>

      <div className="obs-drawer__section">
        <h3 className="obs-drawer__kicker">Displacement</h3>
        <p className="obs-drawer__body">{displacement}</p>
      </div>

      {guardEval && guardEval.reasons.length > 0 && (
        <div className="obs-drawer__section">
          <h3 className="obs-drawer__kicker">Active Commitment Guard Readings</h3>
          <ul className="obs-guard-notes">
            {guardEval.reasons.map((r) => {
              const g = COMMITMENT_GUARDS.find((item) => item.id === r.guardId);
              return (
                <li key={r.guardId} className={`obs-guard-note obs-guard-note--${r.verdict}`}>
                  <span className="obs-guard-note__head">
                    {g?.code} · {g?.shortLabel} — {r.verdict}
                  </span>
                  <span>{r.note}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="obs-drawer__section obs-drawer__question-box">
        <h3 className="obs-drawer__kicker">Carry into next conversation</h3>
        <p className="obs-drawer__question">{node.nextQuestion}</p>
      </div>

      <div className="obs-drawer__actions">
        <button type="button" className="obs-btn obs-btn--primary" onClick={handleCopy}>
          {copied ? 'Copied seed ✓' : 'Copy for conversation'}
        </button>
        <button
          type="button"
          className="obs-btn obs-btn--ghost"
          onClick={() => onPerturbFromNode(node)}
        >
          Perturb from this
        </button>
      </div>

      <div className="obs-drawer__links">
        {node.siteHref && (
          <Link to={node.siteHref} className="obs-link">
            Read essay on toni.ltd →
          </Link>
        )}
        {node.repoPath && (
          <a
            href={`${REPO_BLOB_BASE}${node.repoPath}`}
            target="_blank"
            rel="noreferrer"
            className="obs-link"
          >
            Source: {node.repoPath} ↗
          </a>
        )}
      </div>
    </aside>
  );
}
