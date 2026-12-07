import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AGENT_INTERRUPTIONS,
  CROSSINGS,
  NINE_INSTRUMENTS,
  OBJECT_PRESETS,
  REPO_BLOB_BASE,
} from './data';
import { formatConversationSeed } from './engine';
import type { AgentInterruption, CrossingItem, ProbeId } from './types';

type Props = {
  objectText: string;
  instrumentId: string;
  circledReadingIdx: number | null;
  crossing: CrossingItem | null;
  carried: CrossingItem | null;
  interruption: AgentInterruption | null;
  question: string;
  probeId: ProbeId;
  bits: 0 | 1 | 2;
  saveMessage: string;
  onChangeObjectText: (text: string) => void;
  onSelectInstrument: (id: string) => void;
  onToggleCircleReading: (idx: number) => void;
  onNextCrossing: () => void;
  onNextInterruption: () => void;
  onAlignInterruption: (item: AgentInterruption) => void;
  onChangeQuestion: (value: string) => void;
  onKeepNote: () => void;
};

export function NewObjectPlate({
  objectText,
  instrumentId,
  circledReadingIdx,
  crossing,
  carried,
  interruption,
  question,
  probeId,
  bits,
  saveMessage,
  onChangeObjectText,
  onSelectInstrument,
  onToggleCircleReading,
  onNextCrossing,
  onNextInterruption,
  onAlignInterruption,
  onChangeQuestion,
  onKeepNote,
}: Props) {
  const [editingObject, setEditingObject] = useState(false);
  const [copied, setCopied] = useState(false);

  const lens = NINE_INSTRUMENTS.find((i) => i.id === instrumentId) ?? NINE_INSTRUMENTS[0]!;
  const pickedIdx = circledReadingIdx ?? undefined;
  const circledReading = pickedIdx !== undefined ? lens.readings[pickedIdx] ?? null : null;
  const showCaution =
    lens.cautionFromIndex !== undefined &&
    pickedIdx !== undefined &&
    pickedIdx >= lens.cautionFromIndex &&
    Boolean(lens.cautionText);

  const handleCopy = async () => {
    const seed = formatConversationSeed({
      objectText,
      instrumentId: lens.id,
      circledReading,
      crossing,
      carried,
      interruption,
      question: question || lens.ask,
      probeId,
      bits,
    });
    try {
      await navigator.clipboard.writeText(seed);
    } catch {
      // Ignore restricted clipboard failures.
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="mono-object-view">
      {/* Editable New Object headline — strictly Possibility register */}
      <section className="mono-object-header" aria-label="Object under inspection">
        <div className="mono-object-header__top">
          <small className="mono-kicker mono-kicker--possibility">
            Plate VI · possibility · attraction, not a Geometry thesis
          </small>
          <button
            type="button"
            className="mono-text-btn"
            onClick={() => setEditingObject((v) => !v)}
          >
            {editingObject ? 'Done editing' : 'Change object / write your own ✎'}
          </button>
        </div>

        {!editingObject ? (
          <h2 className="mono-object-headline">{objectText}</h2>
        ) : (
          <div className="mono-object-editor">
            <label htmlFor="mono-object-input" className="mono-sr-only">
              Unfamiliar idea or question under inspection
            </label>
            <input
              id="mono-object-input"
              type="text"
              className="mono-object-input"
              value={objectText}
              onChange={(e) => onChangeObjectText(e.target.value)}
              placeholder="Write any unfamiliar question or attraction to inspect..."
            />
            <div className="mono-quick-pairs">
              <span className="mono-mono-label">Presets:</span>
              {OBJECT_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="mono-text-btn"
                  onClick={() => {
                    onChangeObjectText(p.text);
                    setEditingObject(false);
                  }}
                >
                  {p.text}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <div className="mono-spread mono-spread--object">
        {/* Left: 9 Instruments + Path-Dependent Crossings + Agent Interruptions */}
        <div className="mono-instruments-col">
          <div className="mono-instruments-strip">
            <small className="mono-kicker">
              9 instruments left by Round 001 &amp; September escalations
            </small>
            <div className="mono-bits mono-bits--wrap" role="tablist" aria-label="Nine instruments">
              {NINE_INSTRUMENTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={lens.id === item.id}
                  className={`mono-bit-btn${item.register === 'commitment' ? ' mono-bit-btn--azure' : ''}`}
                  onClick={() => {
                    onSelectInstrument(item.id);
                    if (!question.trim()) onChangeQuestion(item.ask);
                  }}
                >
                  {item.code} · {item.name}
                </button>
              ))}
            </div>
          </div>

          <section className="mono-lens-reading" aria-live="polite">
            <div className="mono-lens-reading__head">
              <small className={`mono-kicker mono-kicker--${lens.register}`}>
                {lens.register} · {lens.code} · {lens.name}
              </small>
              <a
                href={`${REPO_BLOB_BASE}${lens.repoPath}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mono-inline-link mono-inline-link--muted"
              >
                {lens.sourceLabel} ↗
              </a>
            </div>
            <p className="mono-lens-reading__rule">{lens.rule}</p>

            <div className="mono-readings-list" role="group" aria-label="Circle the reading that pulls">
              <span className="mono-mono-label">
                Speculative readings (circle one to pull into your sleeve):
              </span>
              {lens.readings.map((r, idx) => {
                const isPicked = pickedIdx === idx;
                return (
                  <button
                    key={r}
                    type="button"
                    className={`mono-reading-btn${isPicked ? ' mono-reading-btn--circled' : ''}`}
                    aria-pressed={isPicked}
                    onClick={() => {
                      onToggleCircleReading(idx);
                      if (!isPicked) {
                        onChangeQuestion(lens.ask);
                      }
                    }}
                  >
                    <span className="mono-reading-btn__mark" aria-hidden="true">
                      {isPicked ? '◉' : '○'}
                    </span>
                    <span>{r}</span>
                  </button>
                );
              })}
            </div>

            {showCaution && (
              <p className="mono-caution" role="note">
                {lens.cautionText}
              </p>
            )}
          </section>

          {/* Codex's Path-Dependent Crossing (carries prior question forward) */}
          <section className="mono-crossing-block" aria-label="Path-dependent crossing">
            <div className="mono-crossing-block__head">
              <small className="mono-kicker mono-kicker--possibility">
                Possibility · path-dependent crossing ({CROSSINGS.length} authored)
              </small>
              <button type="button" className="mono-italic-action" onClick={onNextCrossing}>
                {crossing ? 'Try another crossing ↻' : 'Introduce a perturbation ↗'}
              </button>
            </div>

            {crossing ? (
              <div className="mono-crossing-card">
                <h3>{crossing.name}</h3>
                <p>{crossing.body}</p>
                {carried && (
                  <p className="mono-carried">
                    <em>Carried from “{carried.name}”:</em> {carried.ask}
                  </p>
                )}
                <div className="mono-plate-line__links">
                  {crossing.siteHref && (
                    <Link to={crossing.siteHref} className="mono-inline-link">
                      Read essay →
                    </Link>
                  )}
                  <a
                    href={`${REPO_BLOB_BASE}${crossing.repoPath}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mono-inline-link mono-inline-link--muted"
                  >
                    {crossing.sourceLabel} ↗
                  </a>
                  <button
                    type="button"
                    className="mono-text-btn"
                    onClick={() => onChangeQuestion(crossing.ask)}
                  >
                    Move question to sleeve ↓
                  </button>
                </div>
              </div>
            ) : (
              <p className="mono-muted-prose">
                Click <em>Introduce a perturbation ↗</em> to bring another repository source into
                collision with this object. Try it twice — the second crossing carries a question
                from the first.
              </p>
            )}
          </section>

          {/* Agent Interruption Slot (interruptions.json — "Worth interrupting us for") */}
          <section className="mono-crossing-block" aria-label="Agent interruptions">
            <div className="mono-crossing-block__head">
              <small className="mono-kicker">
                Agent interruption · worth interrupting us for ({AGENT_INTERRUPTIONS.length})
              </small>
              <button type="button" className="mono-italic-action" onClick={onNextInterruption}>
                {interruption ? 'Next interruption ↻' : 'Check interruptions ↗'}
              </button>
            </div>

            {interruption && (
              <div className="mono-interruption-card">
                <span className="mono-mono-label">{interruption.kicker}</span>
                <h3>{interruption.title}</h3>
                <ul className="mono-prov-list">
                  {interruption.provenance.map((p) => (
                    <li key={p.source}>
                      <strong>{p.label}</strong>{' '}
                      <span className="mono-mono-inline">({p.source})</span>: {p.fact}
                    </li>
                  ))}
                </ul>
                <p className="mono-speculative-bridge">{interruption.speculativeBridge}</p>
                <div className="mono-plate-line__links">
                  <button
                    type="button"
                    className="mono-text-btn"
                    onClick={() => onChangeQuestion(interruption.question)}
                  >
                    Move question to sleeve ↓
                  </button>
                  <button
                    type="button"
                    className="mono-text-btn"
                    onClick={() => onAlignInterruption(interruption)}
                  >
                    Align observatory to this →
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right: The Sleeve (Departure & Return — strictly Possibility register) */}
        <aside className="mono-sleeve" aria-label="The sleeve — takeaway question">
          <small className="mono-kicker mono-kicker--possibility">
            The sleeve · not a claim
          </small>
          <h3 className="mono-sleeve__title">For the next conversation</h3>
          <p className="mono-sleeve__note">
            Rewrite this into a question worth leaving with. Nothing on this page can promote it
            into Commitment ink or rewrite Memory.
          </p>

          <label htmlFor="mono-sleeve-question" className="mono-sr-only">
            Question to take into your next conversation
          </label>
          <textarea
            id="mono-sleeve-question"
            className="mono-textarea"
            rows={5}
            value={question}
            onChange={(e) => onChangeQuestion(e.target.value)}
            placeholder={lens.ask}
          />

          <div className="mono-sleeve__actions">
            <button type="button" className="mono-italic-action" onClick={onKeepNote}>
              Keep in Field notes
            </button>
            <button type="button" className="mono-italic-action" onClick={handleCopy}>
              {copied ? 'Copied provenance seed ✓' : 'Copy for next conversation'}
            </button>
          </div>

          {saveMessage && (
            <p className="mono-status" role="status">
              {saveMessage}
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
