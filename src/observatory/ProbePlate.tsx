import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { COMMITMENT_GUARDS, REPO_BLOB_BASE } from './data';
import {
  WORLD_STATES,
  distinguishableCount,
  evaluateCutLoad,
  evaluateDissociation,
  sensorReading,
} from './engine';
import type { GuardId, ProbeId } from './types';

type Props = {
  probeId: ProbeId;
  bits: 0 | 1 | 2;
  sensorOn: boolean;
  actuatorOn: boolean;
  rodSplit: boolean;
  activeGuard: GuardId | null;
  onChangeProbe: (id: ProbeId) => void;
  onChangeBits: (bits: 0 | 1 | 2) => void;
  onToggleSensor: () => void;
  onToggleActuator: () => void;
  onToggleRodSplit: () => void;
  onSelectGuard: (id: GuardId | null) => void;
  onJumpToObject: () => void;
};

/** Generates Codex's crisp polar engraving path for one world state phase. */
function buildPolarFamily(phase: number): string[] {
  const paths: string[] = [];
  for (let line = 0; line < 11; line += 1) {
    let d = '';
    for (let j = 0; j <= 360; j += 2) {
      const a = (j * Math.PI) / 180;
      const r =
        95 +
        31 * Math.cos(3 * a + (phase * Math.PI) / 2 + line * 0.055) +
        10 * Math.sin(2 * a + line * 0.1) +
        line * 0.72;
      d += `${j ? 'L' : 'M'}${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
    }
    paths.push(`${d}Z`);
  }
  return paths;
}

const POLAR_FAMILIES = [0, 1, 2, 3].map((phase) => buildPolarFamily(phase));

const PROBE_META: Record<
  ProbeId,
  {
    code: string;
    tab: string;
    kicker: string;
    title: string;
    quote: string;
    body: string;
    caption: string;
    sourceLabel: string;
    repoPath: string;
    siteHref?: string;
  }
> = {
  boundedness: {
    code: '01',
    tab: 'Boundedness · 0–2 bits',
    kicker: 'Memory · failed universal claim',
    title: 'A world small enough to carry',
    quote: '“The intended intuition concerns relative capacity, not boundedness in isolation.”',
    body: 'The working backbone claimed a bounded system must miss possibilities. Hold the four-state world X = {00, 01, 10, 11} fixed and widen the sensor from zero to one to two bits. Two indistinguishable pairs separate into four distinct readings — breaking the universal claim on sight.',
    caption:
      'Four world states seen through a bounded learner. Copper traces pick one representative per distinguishable sensor class. Polar curves are an engraving encoding, not empirical samples.',
    sourceLabel: 'Inspect the four-state counterexample',
    repoPath: 'fieldwork/probes/boundedness-alone-does-not-imply-incompleteness.md',
  },
  dissociation: {
    code: '02',
    tab: 'Dissociation · predict / act / control',
    kicker: 'Commitment · narrow surviving distinction',
    title: 'Prediction does not buy control',
    quote: '“Small deterministic systems separate perfect next-state prediction from intervention and target control.”',
    body: 'Round 001’s strongest surviving distinction: toggle the sensor and actuator independently. Observing x(t+1) = x(t) gives perfect prediction with zero control; pushing without observability intervenes without target control. Neither capability implies the other.',
    caption:
      'Finite deterministic transition system with toggleable observation and actuation channels. Only the conjunction unlocks target control.',
    sourceLabel: 'Inspect the dissociation probe',
    repoPath: 'fieldwork/probes/prediction-intervention-control-dissociate.md',
    siteHref: '/read/the-curve',
  },
  cut: {
    code: '03',
    tab: 'The Cut · 1 rod → 2 rods',
    kicker: 'Memory · essay & QFT gluing witness',
    title: 'One rod became two',
    quote: '“One rod became two. Nothing about it looked different, and the load at the connection doubled.”',
    body: 'On 17 July 1981 at the Hyatt Regency, swapping one continuous hanger rod for two offset rods preserved the lobby silhouette while doubling shear load on the fourth-floor nut. Compare directly with QFT Escalation 003: local moves are only equivalent when a gluing law preserves the global invariant.',
    caption:
      'Orthographic section of the fourth-floor walkway box-beam connection. Toggle the local rod substitution and watch the connection load double while the visible profile stays invariant.',
    sourceLabel: 'Read The Cut (1981) & QFT Escalation 003',
    repoPath: 'content/writing/the-cut.md',
    siteHref: '/read/the-cut',
  },
};

export function ProbePlate({
  probeId,
  bits,
  sensorOn,
  actuatorOn,
  rodSplit,
  activeGuard,
  onChangeProbe,
  onChangeBits,
  onToggleSensor,
  onToggleActuator,
  onToggleRodSplit,
  onSelectGuard,
  onJumpToObject,
}: Props) {
  const meta = PROBE_META[probeId];
  const distCount = distinguishableCount(bits);
  const dissoc = evaluateDissociation(sensorOn, actuatorOn);
  const cut = evaluateCutLoad(rodSplit);

  const copperRepresentativeIndices = useMemo(() => {
    const seen = new Set<string>();
    const indices: number[] = [];
    WORLD_STATES.forEach((state, idx) => {
      const r = sensorReading(state, bits);
      if (!seen.has(r)) {
        seen.add(r);
        indices.push(idx);
      }
    });
    return indices;
  }, [bits]);

  const guardObj = activeGuard
    ? COMMITMENT_GUARDS.find((g) => g.id === activeGuard) ?? null
    : null;

  return (
    <div className="mono-spread">
      {/* Left: Codex Monograph Optical Plate */}
      <figure className="mono-plate-col">
        {/* Quiet 3-probe selector hairline */}
        <div className="mono-probe-tabs" role="tablist" aria-label="Playable probes">
          {(['boundedness', 'dissociation', 'cut'] as ProbeId[]).map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={probeId === id}
              className="mono-probe-tab"
              onClick={() => onChangeProbe(id)}
            >
              <span>{PROBE_META[id].code}</span> {PROBE_META[id].tab}
            </button>
          ))}
        </div>

        {/* Probe 01: Codex's exact polar engraving plate + live bit register */}
        {probeId === 'boundedness' && (
          <>
            <div className="mono-optical-plate">
              <div className="mono-index-col">
                <i>Index</i>
                <span>
                  <b>—</b> World (4 states)
                </span>
                <span className="mono-copper">
                  <b>—</b> Sensor ({distCount} {distCount === 1 ? 'class' : 'classes'})
                </span>
              </div>

              <svg
                className="mono-svg-plot"
                viewBox="-165 -165 330 330"
                role="img"
                aria-label={`Polar engraving showing 4 world states and ${distCount} distinguishable sensor classes at ${bits} bits`}
              >
                <g className="mono-reticle" fill="none" strokeWidth="0.5">
                  {[48, 96, 144].map((r) => (
                    <circle key={r} r={r} strokeDasharray="1 2.4" />
                  ))}
                  <path d="M-152 0H152 M0 -152V152" />
                  {Array.from({ length: 25 }, (_, i) => -144 + i * 12).map((x) => (
                    <path key={x} d={`M${x} -2v4 M-2 ${x}h4`} />
                  ))}
                </g>
                {POLAR_FAMILIES.map((paths, phase) => (
                  <g key={`w-${phase}`} className="mono-trace-world" fill="none" strokeWidth="0.46">
                    {paths.map((d, i) => (
                      <path key={i} d={d} />
                    ))}
                  </g>
                ))}
                {copperRepresentativeIndices.map((phase) => (
                  <g key={`c-${phase}`} className="mono-trace-copper" fill="none" strokeWidth="0.58">
                    {POLAR_FAMILIES[phase]!.map((d, i) => (
                      <path key={i} d={d} />
                    ))}
                  </g>
                ))}
              </svg>

              <div className="mono-register">
                <i>Register</i>
                <div>
                  {WORLD_STATES.map((s) => (
                    <div key={s} className="mono-register__row">
                      <span>{s}</span>
                      <span>→</span>
                      <span className="mono-copper">{sensorReading(s, bits)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <figcaption className="mono-caption">
              <i>Pl. II · 01</i>
              <span>{meta.caption}</span>
            </figcaption>

            <fieldset className="mono-fieldset">
              <legend>Sensor capacity</legend>
              <div className="mono-bits" role="group" aria-label="Sensor capacity in bits">
                {([0, 1, 2] as const).map((b) => (
                  <button
                    key={b}
                    type="button"
                    className="mono-bit-btn"
                    aria-pressed={bits === b}
                    onClick={() => onChangeBits(b)}
                  >
                    {b} {b === 1 ? 'bit' : 'bits'}
                  </button>
                ))}
              </div>
              <output className="mono-output">{distCount} / 4 distinguishable</output>
            </fieldset>
          </>
        )}

        {/* Probe 02: Prediction / Intervention / Control Dissociation */}
        {probeId === 'dissociation' && (
          <>
            <div className="mono-diagram-plate">
              <svg
                className="mono-svg-diagram"
                viewBox="0 0 560 280"
                role="img"
                aria-label="Finite system separating sensor observation from actuator intervention and target control"
              >
                {/* Reticle */}
                <line x1="28" y1="140" x2="532" y2="140" className="mono-reticle" strokeDasharray="2 5" />
                {/* World box */}
                <rect x="210" y="76" width="140" height="128" className="mono-box-world" fill="none" />
                <text x="280" y="128" textAnchor="middle" className="mono-svg-serif">
                  State x ∈ {'{0, 1}'}
                </text>
                <text x="280" y="152" textAnchor="middle" className="mono-svg-mono">
                  x(t+1) = f(x, u)
                </text>

                {/* Sensor channel (left) */}
                <line
                  x1="126"
                  y1="140"
                  x2="210"
                  y2="140"
                  className={sensorOn ? 'mono-channel-azure' : 'mono-channel-off'}
                  strokeDasharray={sensorOn ? undefined : '4 4'}
                />
                <circle
                  cx="82"
                  cy="140"
                  r="42"
                  fill="none"
                  className={sensorOn ? 'mono-channel-azure' : 'mono-channel-off'}
                />
                <text x="82" y="137" textAnchor="middle" className="mono-svg-mono">
                  SENSOR
                </text>
                <text x="82" y="154" textAnchor="middle" className="mono-svg-mono">
                  {sensorOn ? 'OPEN' : 'SEVERED'}
                </text>

                {/* Actuator channel (right) */}
                <line
                  x1="350"
                  y1="140"
                  x2="434"
                  y2="140"
                  className={actuatorOn ? 'mono-channel-copper' : 'mono-channel-off'}
                  strokeDasharray={actuatorOn ? undefined : '4 4'}
                />
                <circle
                  cx="478"
                  cy="140"
                  r="42"
                  fill="none"
                  className={actuatorOn ? 'mono-channel-copper' : 'mono-channel-off'}
                />
                <text x="478" y="137" textAnchor="middle" className="mono-svg-mono">
                  ACTUATOR
                </text>
                <text x="478" y="154" textAnchor="middle" className="mono-svg-mono">
                  {actuatorOn ? 'ACTIVE' : 'NONE'}
                </text>

                {/* Feedback loop arc only when both are connected */}
                <path
                  d="M 82 96 Q 280 18 478 96"
                  fill="none"
                  className={dissoc.canControl ? 'mono-channel-azure' : 'mono-channel-off'}
                  strokeDasharray={dissoc.canControl ? undefined : '2 6'}
                />
                <text x="280" y="42" textAnchor="middle" className="mono-svg-mono">
                  {dissoc.canControl ? 'CLOSED CONTROL LOOP' : 'NO CLOSED CONTROL'}
                </text>
              </svg>

              <div className="mono-cap-strip">
                <div className={dissoc.canPredict ? 'mono-cap mono-cap--on' : 'mono-cap'}>
                  <small>Prediction</small>
                  <strong>{dissoc.canPredict ? 'Available' : 'Absent'}</strong>
                </div>
                <div className={dissoc.canIntervene ? 'mono-cap mono-cap--copper' : 'mono-cap'}>
                  <small>Intervention</small>
                  <strong>{dissoc.canIntervene ? 'Available' : 'Absent'}</strong>
                </div>
                <div className={dissoc.canControl ? 'mono-cap mono-cap--on' : 'mono-cap'}>
                  <small>Target control</small>
                  <strong>{dissoc.canControl ? 'Earned' : 'Absent'}</strong>
                </div>
              </div>
              <p className="mono-probe-diagnosis">{dissoc.diagnosis}</p>
            </div>

            <figcaption className="mono-caption">
              <i>Pl. II · 02</i>
              <span>{meta.caption}</span>
            </figcaption>

            <fieldset className="mono-fieldset">
              <legend>Access channels</legend>
              <div className="mono-bits">
                <button
                  type="button"
                  className="mono-bit-btn"
                  aria-pressed={sensorOn}
                  onClick={onToggleSensor}
                >
                  Sensor: {sensorOn ? 'on' : 'off'}
                </button>
                <button
                  type="button"
                  className="mono-bit-btn"
                  aria-pressed={actuatorOn}
                  onClick={onToggleActuator}
                >
                  Actuator: {actuatorOn ? 'on' : 'off'}
                </button>
              </div>
            </fieldset>
          </>
        )}

        {/* Probe 03: The Cut (1 continuous rod vs 2 offset rods) */}
        {probeId === 'cut' && (
          <>
            <div className="mono-diagram-plate">
              <svg
                className="mono-svg-diagram"
                viewBox="0 0 560 280"
                role="img"
                aria-label={
                  rodSplit
                    ? 'Two offset hanger rods doubling load on fourth-floor box-beam nut'
                    : 'One continuous hanger rod carrying fourth-floor and second-floor walkways separately'
                }
              >
                {/* Ceiling anchor */}
                <line x1="120" y1="26" x2="440" y2="26" className="mono-box-world" />
                {/* 4th floor box beam */}
                <rect x="170" y="102" width="220" height="34" fill="none" className="mono-box-world" />
                <text x="410" y="123" className="mono-svg-mono">
                  4TH FLOOR BEAM
                </text>
                {/* 2nd floor box beam */}
                <rect x="170" y="206" width="220" height="34" fill="none" className="mono-box-world" />
                <text x="410" y="227" className="mono-svg-mono">
                  2ND FLOOR BEAM
                </text>

                {!rodSplit ? (
                  <>
                    {/* Single continuous rod */}
                    <line x1="280" y1="26" x2="280" y2="256" className="mono-channel-azure" />
                    <rect x="270" y="136" width="20" height="9" className="mono-nut-azure" />
                    <rect x="270" y="240" width="20" height="9" className="mono-nut-azure" />
                    <text x="150" y="154" textAnchor="end" className="mono-svg-mono">
                      NUT LOAD: 1× P
                    </text>
                  </>
                ) : (
                  <>
                    {/* Upper rod ending at 4th floor nut */}
                    <line x1="258" y1="26" x2="258" y2="148" className="mono-channel-copper" />
                    {/* Second offset rod hanging FROM 4th floor beam down to 2nd floor */}
                    <line x1="306" y1="90" x2="306" y2="256" className="mono-channel-copper" />
                    <rect x="246" y="136" width="24" height="10" className="mono-nut-copper" />
                    <rect x="296" y="92" width="20" height="10" className="mono-nut-copper" />
                    <rect x="296" y="240" width="20" height="9" className="mono-nut-copper" />
                    {/* Fracture ring around overloaded nut */}
                    <circle
                      cx="258"
                      cy="141"
                      r="20"
                      fill="none"
                      className="mono-channel-copper"
                      strokeDasharray="3 3"
                    />
                    <text x="228" y="154" textAnchor="end" className="mono-svg-mono mono-svg-copper">
                      NUT LOAD: 2× P (FAILURE)
                    </text>
                  </>
                )}
              </svg>
              <p className="mono-probe-diagnosis">{cut.summary}</p>
            </div>

            <figcaption className="mono-caption">
              <i>Pl. II · 03</i>
              <span>{meta.caption}</span>
            </figcaption>

            <fieldset className="mono-fieldset">
              <legend>Rod substitution</legend>
              <div className="mono-bits">
                <button
                  type="button"
                  className="mono-bit-btn"
                  aria-pressed={!rodSplit}
                  onClick={() => rodSplit && onToggleRodSplit()}
                >
                  One continuous rod (1×)
                </button>
                <button
                  type="button"
                  className="mono-bit-btn"
                  aria-pressed={rodSplit}
                  onClick={() => !rodSplit && onToggleRodSplit()}
                >
                  Two offset rods (2×)
                </button>
              </div>
              <output className="mono-output">
                Lobby silhouette unchanged · nut load {cut.fourthFloorNutLoadMultiplier}× P
              </output>
            </fieldset>
          </>
        )}
      </figure>

      {/* Right: Folio Prose + 5 Surviving Commitment Guards Kinship */}
      <article className="mono-folio" aria-live="polite">
        <small className="mono-kicker">{meta.kicker}</small>
        <h2 className="mono-h2">{meta.title}</h2>
        <blockquote className="mono-quote">{meta.quote}</blockquote>
        <p className="mono-prose">{meta.body}</p>

        <div className="mono-sources">
          <a
            href={`${REPO_BLOB_BASE}${meta.repoPath}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {meta.sourceLabel} ↗
          </a>
          {meta.siteHref && <Link to={meta.siteHref}>Read essay on toni.ltd →</Link>}
        </div>

        {/* 5 Executable Commitment Guards (Operators kinship without a dense graph) */}
        <section className="mono-guards-section" aria-label="Surviving Commitment Guards">
          <small className="mono-kicker mono-kicker--commitment">
            Commitment · 5 surviving inquiry guards
          </small>
          <div className="mono-bits mono-bits--wrap">
            {COMMITMENT_GUARDS.map((g) => (
              <button
                key={g.id}
                type="button"
                className="mono-bit-btn mono-bit-btn--azure"
                aria-pressed={activeGuard === g.id}
                onClick={() => onSelectGuard(activeGuard === g.id ? null : g.id)}
              >
                {g.code} · {g.label}
              </button>
            ))}
          </div>

          {guardObj && (
            <div className="mono-guard-kinship">
              <p className="mono-guard-kinship__rule">{guardObj.rule}</p>
              <ul className="mono-kinship-list">
                {guardObj.kinship.map((k) => (
                  <li key={k.title}>
                    <div className="mono-kinship-list__head">
                      <strong>{k.title}</strong>
                      <span>{k.date}</span>
                    </div>
                    <p>{k.note}</p>
                    <div className="mono-plate-line__links">
                      {k.siteHref && (
                        <Link to={k.siteHref} className="mono-inline-link">
                          Read essay →
                        </Link>
                      )}
                      {k.repoPath && (
                        <a
                          href={`${REPO_BLOB_BASE}${k.repoPath}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mono-inline-link mono-inline-link--muted"
                        >
                          {k.repoPath} ↗
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <div className="mono-folio-actions">
          <button type="button" className="mono-italic-action" onClick={onJumpToObject}>
            Introduce a perturbation →
          </button>
        </div>
      </article>
    </div>
  );
}
