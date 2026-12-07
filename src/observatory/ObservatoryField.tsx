import { Fragment } from 'react';
import { EPOCHS, OPERATOR_COLUMNS } from './data';
import {
  FIELD_HEIGHT,
  FIELD_WIDTH,
  effectiveLayer,
  effectiveStatusTag,
  epochIndex,
} from './engine';
import type {
  BasisId,
  EpistemicLayer,
  EpochId,
  GuardEvaluation,
  GuardId,
  NodePosition,
  ObservatoryNode,
  PerturbationResult,
  StructuralEdge,
} from './types';

type Props = {
  nodes: ObservatoryNode[];
  edges: StructuralEdge[];
  positions: Record<string, NodePosition>;
  epoch: EpochId;
  basis: BasisId;
  selectedId: string | null;
  highlightedIds: ReadonlySet<string>;
  activeGuards: readonly GuardId[];
  guardEvals: Record<string, GuardEvaluation>;
  perturbation: PerturbationResult | null;
  onSelectNode: (id: string) => void;
  onSelectPerturbation: () => void;
};

function layerSymbol(layer: EpistemicLayer) {
  if (layer === 'commitment') {
    return (
      <svg className="obs-glyph" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="12" cy="12" r="1.75" fill="currentColor" />
      </svg>
    );
  }
  if (layer === 'withdrawn') {
    return (
      <svg className="obs-glyph" viewBox="0 0 24 24" aria-hidden="true">
        <circle
          cx="12"
          cy="12"
          r="8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeDasharray="3 3"
        />
        <line x1="6.5" y1="17.5" x2="17.5" y2="6.5" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    );
  }
  if (layer === 'possibility') {
    return (
      <svg className="obs-glyph" viewBox="0 0 24 24" aria-hidden="true">
        <circle
          cx="12"
          cy="12"
          r="7.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeDasharray="1.8 2.8"
        />
        <line x1="12" y1="2" x2="12" y2="5" stroke="currentColor" strokeWidth="1.3" />
        <line x1="12" y1="19" x2="12" y2="22" stroke="currentColor" strokeWidth="1.3" />
        <line x1="2" y1="12" x2="5" y2="12" stroke="currentColor" strokeWidth="1.3" />
        <line x1="19" y1="12" x2="22" y2="12" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    );
  }
  return (
    <svg className="obs-glyph" viewBox="0 0 24 24" aria-hidden="true">
      <rect
        x="5.5"
        y="5.5"
        width="13"
        height="13"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="12" cy="12" r="2" fill="currentColor" />
    </svg>
  );
}

export function ObservatoryField({
  nodes,
  edges,
  positions,
  epoch,
  basis,
  selectedId,
  highlightedIds,
  activeGuards,
  guardEvals,
  perturbation,
  onSelectNode,
  onSelectPerturbation,
}: Props) {
  const activeEpochIdx = epochIndex(epoch);
  const collidingSet = new Set(perturbation?.collidingNodes.map((c) => c.nodeId) ?? []);
  const hasGuardFilter = activeGuards.length > 0;

  return (
    <div className="obs-stage" data-basis={basis} data-epoch={epoch}>
      {/* Background orthographic plate (grid, coordinate rulings, edges, perturbation rays) */}
      <svg
        className="obs-plate-svg"
        viewBox={`0 0 ${FIELD_WIDTH} ${FIELD_HEIGHT}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* Subtle paper tooth dots */}
        <g className="obs-grain">
          <circle cx="52" cy="54" r="1.1" />
          <circle cx="944" cy="78" r="0.9" />
          <circle cx="142" cy="552" r="1" />
          <circle cx="888" cy="542" r="1" />
          <circle cx="498" cy="34" r="0.9" />
          <circle cx="28" cy="312" r="0.9" />
          <circle cx="972" cy="296" r="1.1" />
        </g>

        {/* Coordinate scaffold per representational basis */}
        {basis === 'trajectory' && (
          <g className="obs-scaffold">
            {/* Horizontal epistemic strata */}
            <line x1="28" y1="162" x2="972" y2="162" className="obs-rule obs-rule--dotted" />
            <line x1="28" y1="288" x2="972" y2="288" className="obs-rule obs-rule--datum" />
            <line x1="28" y1="498" x2="972" y2="498" className="obs-rule obs-rule--dashed" />

            {/* Vertical epoch dividers */}
            {[262, 480, 748].map((x, idx) => (
              <line
                key={x}
                x1={x}
                y1="26"
                x2={x}
                y2="574"
                className={
                  idx + 1 <= activeEpochIdx
                    ? 'obs-rule obs-rule--col'
                    : 'obs-rule obs-rule--col obs-rule--future'
                }
              />
            ))}

            {/* Highlight active epoch band subtly */}
            {(() => {
              const bands = [
                { x: 28, w: 234 },
                { x: 262, w: 218 },
                { x: 480, w: 268 },
                { x: 748, w: 224 },
              ];
              const band = bands[activeEpochIdx]!;
              return (
                <rect
                  x={band.x}
                  y={26}
                  width={band.w}
                  height={548}
                  className="obs-epoch-band"
                />
              );
            })()}
          </g>
        )}

        {basis === 'operators' && (
          <g className="obs-scaffold">
            {[213, 404, 596, 787].map((x) => (
              <line key={x} x1={x} y1="48" x2={x} y2="566" className="obs-rule obs-rule--col" />
            ))}
            <line x1="28" y1="224" x2="972" y2="224" className="obs-rule obs-rule--dotted" />
            <line x1="28" y1="472" x2="972" y2="472" className="obs-rule obs-rule--dashed" />
          </g>
        )}

        {basis === 'displacement' && (
          <g className="obs-scaffold">
            <ellipse cx="500" cy="308" rx="112" ry="82" className="obs-ring obs-ring--inner" />
            <ellipse cx="500" cy="308" rx="232" ry="162" className="obs-ring obs-ring--mid" />
            <ellipse cx="500" cy="308" rx="344" ry="224" className="obs-ring obs-ring--commit" />
            <ellipse cx="500" cy="308" rx="434" ry="256" className="obs-ring obs-ring--outer" />
            <line x1="500" y1="32" x2="500" y2="584" className="obs-rule obs-rule--axis" />
            <line x1="36" y1="308" x2="964" y2="308" className="obs-rule obs-rule--axis" />
            <circle cx="500" cy="308" r="4" className="obs-origin-core" />
          </g>
        )}

        {/* Structural relationships */}
        <g className="obs-edges">
          {edges.map((edge) => {
            const a = positions[edge.from];
            const b = positions[edge.to];
            if (!a || !b) return null;

            const isFocused =
              selectedId === edge.from ||
              selectedId === edge.to ||
              (highlightedIds.has(edge.from) && highlightedIds.has(edge.to));
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2 - (edge.kind === 'fracture' ? 18 : 12);

            return (
              <path
                key={edge.id}
                d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                className={`obs-edge obs-edge--${edge.kind}${isFocused ? ' obs-edge--active' : ''}`}
              />
            );
          })}
        </g>

        {/* Live Perturbation rays — explicitly dotted speculative connections */}
        {perturbation && (
          <g className="obs-perturb-rays">
            {perturbation.collidingNodes.map((c) => {
              const target = positions[c.nodeId];
              if (!target) return null;
              const mx = (perturbation.x + target.x) / 2;
              const my = Math.min(perturbation.y, target.y) - 14;
              return (
                <path
                  key={c.nodeId}
                  d={`M ${perturbation.x} ${perturbation.y} Q ${mx} ${my} ${target.x} ${target.y}`}
                  className="obs-ray"
                />
              );
            })}
          </g>
        )}
      </svg>

      {/* Crisp HTML coordinate annotations (never distorted by SVG aspect ratio) */}
      <div className="obs-annotations" aria-hidden="true">
        {basis === 'trajectory' && (
          <Fragment>
            <span className="obs-stratum" style={{ top: '10%' }}>
              Possibility · unpromoted
            </span>
            <span className="obs-stratum obs-stratum--accent" style={{ top: '36%' }}>
              Commitment · earned
            </span>
            <span className="obs-stratum" style={{ top: '61%' }}>
              Memory · immutable
            </span>
            <span className="obs-stratum obs-stratum--fracture" style={{ top: '87%' }}>
              Withdrawn · preserved
            </span>

            {EPOCHS.map((ep, idx) => {
              const leftPct = [14.5, 37.1, 61.4, 86.0][idx]!;
              return (
                <span
                  key={ep.id}
                  className={`obs-col-head${idx === activeEpochIdx ? ' obs-col-head--active' : ''}${idx > activeEpochIdx ? ' obs-col-head--future' : ''}`}
                  style={{ left: `${leftPct}%` }}
                >
                  {ep.code} {ep.label}
                </span>
              );
            })}
          </Fragment>
        )}

        {basis === 'operators' && (
          <Fragment>
            {OPERATOR_COLUMNS.map((col, idx) => {
              const leftPct = [11.8, 30.8, 50.0, 69.2, 88.2][idx]!;
              return (
                <span key={col.id} className="obs-col-head obs-col-head--active" style={{ left: `${leftPct}%` }}>
                  {col.short}
                </span>
              );
            })}
            <span className="obs-stratum obs-stratum--accent" style={{ top: '34%' }}>
              Commitment band
            </span>
            <span className="obs-stratum obs-stratum--fracture" style={{ top: '84%' }}>
              Withdrawn
            </span>
          </Fragment>
        )}

        {basis === 'displacement' && (
          <Fragment>
            <div className="obs-center-caption">
              <span className="obs-center-caption__kicker">Founding Gravity</span>
              <span className="obs-center-caption__text">
                How does a bounded learner own understanding without self-certifying?
              </span>
            </div>
            <span className="obs-stratum" style={{ top: '4%' }}>
              Outer shell · Escalations &amp; Attractions
            </span>
            <span className="obs-stratum obs-stratum--accent" style={{ top: '92%' }}>
              Azimuth · 5 Commitments &amp; Probes
            </span>
          </Fragment>
        )}
      </div>

      {/* Native accessible button layer mapped 1:1 to logical field coordinates */}
      <div className="obs-nodes-layer">
        {nodes.map((node) => {
          const pos = positions[node.id];
          if (!pos) return null;
          const layer = effectiveLayer(node, epoch);
          const tag = effectiveStatusTag(node, epoch);
          const isSelected = selectedId === node.id;
          const isHighlighted = highlightedIds.has(node.id) || collidingSet.has(node.id);
          const guardEval = guardEvals[node.id];
          const verdict = guardEval?.verdict ?? 'neutral';
          const isDimmed =
            (hasGuardFilter && verdict === 'neutral' && !isSelected && !isHighlighted) ||
            (Boolean(perturbation) && !collidingSet.has(node.id) && !isSelected && verdict === 'neutral');

          const xPct = (pos.x / FIELD_WIDTH) * 100;
          const yPct = (pos.y / FIELD_HEIGHT) * 100;

          return (
            <button
              key={node.id}
              type="button"
              className={[
                'obs-node',
                `obs-node--${layer}`,
                verdict !== 'neutral' ? `obs-node--guard-${verdict}` : '',
                isSelected ? 'obs-node--selected' : '',
                isHighlighted ? 'obs-node--highlighted' : '',
                isDimmed ? 'obs-node--dimmed' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              style={{
                left: `${xPct}%`,
                top: `${yPct}%`,
              }}
              aria-pressed={isSelected}
              aria-label={`${node.label} — ${layer} (${tag}, ${node.date})`}
              onClick={() => onSelectNode(node.id)}
            >
              <span className="obs-node__marker">{layerSymbol(layer)}</span>
              <span className="obs-node__label">{node.shortLabel}</span>
            </button>
          );
        })}

        {/* Speculative Perturbation Beacon (strictly Possibility layer) */}
        {perturbation && (
          <button
            type="button"
            className="obs-node obs-node--possibility obs-node--beacon"
            style={{
              left: `${(perturbation.x / FIELD_WIDTH) * 100}%`,
              top: `${(perturbation.y / FIELD_HEIGHT) * 100}%`,
            }}
            aria-label={`Simulated perturbation: ${perturbation.label} (possibility layer, unverified)`}
            onClick={onSelectPerturbation}
          >
            <span className="obs-node__marker">{layerSymbol('possibility')}</span>
            <span className="obs-node__label obs-node__label--beacon">
              {perturbation.label}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
