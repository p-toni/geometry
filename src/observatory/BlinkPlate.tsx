import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ARCHIVE_PLATES, PLATE_ORDER, REPO_BLOB_BASE } from './data';
import { computeBlinkDiff, scorePredictions } from './engine';
import type { PlateId, PredictionMark } from './types';

type Props = {
  plateA: PlateId;
  plateB: PlateId;
  unsealed: boolean;
  predictions: Partial<Record<number, PredictionMark>>;
  onChangePair: (a: PlateId, b: PlateId) => void;
  onSetPrediction: (slot: number, mark: PredictionMark) => void;
  onUnseal: () => void;
  onJumpToProbe: () => void;
  onJumpToObject: () => void;
};

const PREDICTION_OPTIONS: PredictionMark[] = ['holds', 'narrows', 'falls', 'unclear'];

export function BlinkPlate({
  plateA,
  plateB,
  unsealed,
  predictions,
  onChangePair,
  onSetPrediction,
  onUnseal,
  onJumpToProbe,
  onJumpToObject,
}: Props) {
  const [phase, setPhase] = useState<'a' | 'b'>('a');
  const [blinking, setBlinking] = useState(false);
  const [showDiff, setShowDiff] = useState(true);
  const [laterInk, setLaterInk] = useState(false);

  const pA = ARCHIVE_PLATES.find((p) => p.id === plateA) ?? ARCHIVE_PLATES[2]!;
  const pB = ARCHIVE_PLATES.find((p) => p.id === plateB) ?? ARCHIVE_PLATES[3]!;
  const active = phase === 'a' ? pA : pB;
  const other = phase === 'a' ? pB : pA;
  const movedSlots = computeBlinkDiff(pA, pB);
  const predScore = scorePredictions(predictions);

  useEffect(() => {
    if (!blinking) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setBlinking(false);
      return;
    }
    const timer = window.setInterval(() => {
      setPhase((prev) => (prev === 'a' ? 'b' : 'a'));
    }, 1150);
    return () => window.clearInterval(timer);
  }, [blinking]);

  const handleSelectPlate = (which: 'a' | 'b', id: PlateId) => {
    const target = ARCHIVE_PLATES.find((p) => p.id === id);
    if (target?.sealedByDefault && !unsealed) {
      // Guide straight to Plate IV prediction seal if trying to open V/VI before unsealing.
      setBlinking(false);
      onChangePair('III', 'IV');
      setPhase('b');
      return;
    }
    if (which === 'a') onChangePair(id, plateB);
    else onChangePair(plateA, id);
    setPhase(which);
  };

  const handleUnsealAndBlink = () => {
    onUnseal();
    onChangePair('IV', 'V');
    setPhase('b');
    setBlinking(false);
  };

  return (
    <div className="mono-spread">
      {/* Left: The Photographic Blink Comparator Plate */}
      <figure className="mono-plate-col">
        <div className="mono-comparator">
          <div className="mono-comparator__bar">
            <span className="mono-mono-label">
              Showing {phase.toUpperCase()} · {active.roman} ({active.date}) against {other.roman}
            </span>
            <div className="mono-comparator__controls">
              <button
                type="button"
                className="mono-bit-btn"
                aria-pressed={phase === 'a' && !blinking}
                onClick={() => {
                  setBlinking(false);
                  setPhase('a');
                }}
              >
                Hold {pA.id}
              </button>
              <button
                type="button"
                className="mono-bit-btn"
                aria-pressed={blinking}
                onClick={() => setBlinking((v) => !v)}
              >
                {blinking ? 'Stop blink' : `Blink ${pA.id} ↔ ${pB.id}`}
              </button>
              <button
                type="button"
                className="mono-bit-btn"
                aria-pressed={phase === 'b' && !blinking}
                onClick={() => {
                  setBlinking(false);
                  setPhase('b');
                }}
              >
                Hold {pB.id}
              </button>
              <button
                type="button"
                className="mono-bit-btn"
                aria-pressed={showDiff}
                onClick={() => setShowDiff((v) => !v)}
              >
                Diff
              </button>
              <button
                type="button"
                className="mono-bit-btn mono-bit-btn--azure"
                aria-pressed={laterInk}
                onClick={() => setLaterInk((v) => !v)}
              >
                Later ink
              </button>
            </div>
          </div>

          <ol className="mono-plate-lines" aria-live="polite">
            {active.lines.map((line) => {
              const moved = showDiff && movedSlots.has(line.slot);
              const myGuess = predictions[line.slot];
              const showGuessComparison = unsealed && (active.id === 'IV' || active.id === 'V') && myGuess;

              return (
                <li
                  key={line.slot}
                  className={[
                    'mono-plate-line',
                    `mono-reg--${line.register}`,
                    moved ? 'mono-plate-line--moved' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <span className="mono-plate-line__num">0{line.slot}</span>
                  <div className="mono-plate-line__body">
                    <p className="mono-plate-line__text">{line.text}</p>

                    {laterInk && line.laterInk && (
                      <p className="mono-plate-line__later">{line.laterInk}</p>
                    )}

                    {/* Sealed prediction marks on Plate IV before Plates V & VI open */}
                    {!unsealed && active.id === 'IV' && (
                      <div className="mono-predict-row" role="group" aria-label={`Predict clause ${line.slot}`}>
                        {PREDICTION_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            className="mono-mark-btn"
                            aria-pressed={myGuess === opt}
                            onClick={() => onSetPrediction(line.slot, opt)}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}

                    {showGuessComparison && (
                      <p className="mono-guess-compare">
                        <span className="mono-guess-compare__mine">Your mark: {myGuess}</span>
                        {line.actualVerdict && (
                          <span className="mono-guess-compare__actual">
                            · Record: {line.actualVerdict}
                          </span>
                        )}
                      </p>
                    )}

                    <div className="mono-plate-line__links">
                      {line.siteHref && (
                        <Link to={line.siteHref} className="mono-inline-link">
                          Read essay →
                        </Link>
                      )}
                      {line.repoPath && (
                        <a
                          href={`${REPO_BLOB_BASE}${line.repoPath}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mono-inline-link mono-inline-link--muted"
                        >
                          {line.repoPath} ↗
                        </a>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {active.newObject && (
            <div className="mono-pluto-box">
              <span className="mono-mono-label">New object on Plate VI · not a Geometry thesis</span>
              <p className="mono-pluto-box__line">{active.newObject.text}</p>
              <p className="mono-pluto-box__note">{active.newObject.note}</p>
              <button type="button" className="mono-italic-action" onClick={onJumpToObject}>
                Measure this object under 9 instruments →
              </button>
            </div>
          )}
        </div>

        <figcaption className="mono-caption">
          <i>Pl. I</i>
          <span>
            Blink comparator across six dated snapshots of the same six positions. Black is
            immutable memory; azure is earned commitment; copper struck lines are withdrawn; grey
            italic is possibility.
          </span>
        </figcaption>

        {/* Plate A / Plate B hairline calibration selectors */}
        <div className="mono-pair-selectors">
          <fieldset className="mono-fieldset">
            <legend>Plate A</legend>
            <div className="mono-bits">
              {PLATE_ORDER.map((id) => {
                const meta = ARCHIVE_PLATES.find((p) => p.id === id)!;
                const locked = Boolean(meta.sealedByDefault && !unsealed);
                return (
                  <button
                    key={id}
                    type="button"
                    className="mono-bit-btn"
                    aria-pressed={plateA === id}
                    disabled={locked}
                    onClick={() => handleSelectPlate('a', id)}
                    title={locked ? 'Unseal via Plate IV first' : `${meta.roman}: ${meta.title}`}
                  >
                    {id}
                    {locked ? ' ·' : ''}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="mono-fieldset">
            <legend>Plate B</legend>
            <div className="mono-bits">
              {PLATE_ORDER.map((id) => {
                const meta = ARCHIVE_PLATES.find((p) => p.id === id)!;
                const locked = Boolean(meta.sealedByDefault && !unsealed);
                return (
                  <button
                    key={id}
                    type="button"
                    className="mono-bit-btn"
                    aria-pressed={plateB === id}
                    disabled={locked}
                    onClick={() => handleSelectPlate('b', id)}
                    title={locked ? 'Unseal via Plate IV first' : `${meta.roman}: ${meta.title}`}
                  >
                    {id}
                    {locked ? ' ·' : ''}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* Quick meaningful plate pairings */}
        <div className="mono-quick-pairs">
          <span className="mono-mono-label">Named blinks:</span>
          <button
            type="button"
            className="mono-text-btn"
            onClick={() => {
              onChangePair('I', 'II');
              setPhase('a');
              setBlinking(false);
            }}
          >
            I ↔ II (origin → grounded essays)
          </button>
          <button
            type="button"
            className="mono-text-btn"
            onClick={() => {
              onChangePair('III', 'IV');
              setPhase('a');
              setBlinking(false);
            }}
          >
            III ↔ IV (seed → backbone)
          </button>
          {unsealed && (
            <>
              <button
                type="button"
                className="mono-text-btn"
                onClick={() => {
                  onChangePair('IV', 'V');
                  setPhase('b');
                  setBlinking(false);
                }}
              >
                IV ↔ V (withdrawal)
              </button>
              <button
                type="button"
                className="mono-text-btn"
                onClick={() => {
                  onChangePair('V', 'VI');
                  setPhase('b');
                  setBlinking(false);
                }}
              >
                V ↔ VI (new object)
              </button>
            </>
          )}
        </div>
      </figure>

      {/* Right: Unhurried Editorial Folio */}
      <article className="mono-folio" aria-live="polite">
        <small className={`mono-kicker mono-kicker--${active.register}`}>
          {active.register} · {active.roman} · {active.date}
        </small>
        <h2 className="mono-h2">{active.title}</h2>
        <blockquote className="mono-quote">{active.quote}</blockquote>
        <p className="mono-prose">{active.body}</p>

        {/* Sealed Plates V & VI callout (Claude's prediction-before-reveal) */}
        {!unsealed ? (
          <div className="mono-seal-box">
            <small className="mono-kicker">Plates V &amp; VI are sealed</small>
            <p className="mono-seal-box__text">
              Before seeing what Round 001 withdrew, switch to <strong>Plate IV</strong> and mark
              each clause as <em>holds, narrows, falls,</em> or <em>unclear</em> — or unseal
              directly to inspect the closeout and Plate VI.
            </p>
            <div className="mono-seal-box__actions">
              {active.id !== 'IV' ? (
                <button
                  type="button"
                  className="mono-italic-action"
                  onClick={() => {
                    onChangePair('III', 'IV');
                    setPhase('b');
                    setBlinking(false);
                  }}
                >
                  Mark Plate IV first ({predScore.marked}/6) →
                </button>
              ) : (
                <button
                  type="button"
                  className="mono-italic-action"
                  onClick={handleUnsealAndBlink}
                >
                  {predScore.marked > 0
                    ? `Unseal V & VI and compare (${predScore.marked}/6 marked) →`
                    : 'Unseal Plates V & VI →'}
                </button>
              )}
              {active.id !== 'IV' && (
                <button type="button" className="mono-text-btn" onClick={handleUnsealAndBlink}>
                  Unseal without guessing
                </button>
              )}
            </div>
          </div>
        ) : (
          predScore.marked > 0 && (
            <p className="mono-score-line">
              Prediction record preserved in grey italic: {predScore.matched} of {predScore.marked}{' '}
              marks matched Round 001’s actual disposition.
            </p>
          )
        )}

        <div className="mono-sources">
          <a
            href={`${REPO_BLOB_BASE}${active.repoPath}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {active.sourceLabel} ↗
          </a>
          {active.siteLinks?.map((s) => (
            <Link key={s.href} to={s.href}>
              {s.label} →
            </Link>
          ))}
        </div>

        <div className="mono-folio-actions">
          <button type="button" className="mono-italic-action" onClick={onJumpToProbe}>
            Enact the 4-state counterexample →
          </button>
          <button type="button" className="mono-italic-action" onClick={onJumpToObject}>
            Introduce a perturbation / Plate VI ↗
          </button>
        </div>
      </article>
    </div>
  );
}
