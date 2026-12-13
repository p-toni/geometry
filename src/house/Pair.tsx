import { useState } from 'react';
import { Perspective } from './Perspective';
import { field, specimen, distances } from './optics';

export function Pair() {
  const [reference, change] = useState(false);
  const [freq, tune] = useState(125);
  const [phase, show] = useState(false);
  const [split, separate] = useState(true);
  const pair = [specimen(0, reference), specimen(1, reference)];
  const format = (x: number) => (Math.abs(x) < 0.000005 ? '0.00000' : x.toFixed(5));
  return (
    <div className="opening scientific pair">
      <div>
        <a href="/encounters/diffraction" className="label">
          ← The two-point experiment
        </a>
        <h1>
          Two objects.
          <br />
          <i>One trace?</i>
        </h1>
        <Perspective
          kind="pair"
          value={freq}
          shift={Number(reference) + 2 * Number(phase) + 4 * Number(split)}
          caption={(phase ? 'Complex amplitude' : 'Normalised intensity') + '　 /　 f = 0 → ½'}
        />
        <div className="switches">
          <button aria-pressed={!phase} onClick={() => show(false)}>
            Intensity
          </button>
          <button aria-pressed={phase} onClick={() => show(true)}>
            Complex field
          </button>
          <button aria-pressed={!split} onClick={() => separate(!split)}>
            {split ? 'Superimpose' : 'Separate'}
          </button>
        </div>
      </div>
      <div className="study pair-controls">
        <small>Diffraction　 /　 II</small>
        <p>
          Can you tell these objects apart by intensity alone? Each point scatters equally. Even a mirror
          cannot turn A into B.
        </p>
        <div className="numbers">
          {pair.map((xs, i) => {
            const { re, im, power } = field(xs, freq / 1000);
            return (
              <div key={i}>
                <b>{i ? 'B' : 'A'}</b>　{xs.join(' · ')}
                <output>
                  {phase
                    ? format(re) + (im < 0 ? ' − ' : ' + ') + format(Math.abs(im)) + ' i'
                    : format(power)}
                </output>
              </div>
            );
          })}
        </div>
        <label>
          Spatial frequency　{(freq / 1000).toFixed(3)}
          <input type="range" min="0" max="500" value={freq} onChange={(e) => tune(+e.target.value)} />
        </label>
        <button className="reference" aria-pressed={reference} onClick={() => change(!reference)}>
          {reference ? 'Remove' : 'Add'} one known scatterer at 20 {reference ? '−' : '+'}
        </button>
        <p aria-live="polite">
          {reference
            ? 'The added point interferes with each object. Try 0.125. What information has the reference made available?'
            : phase
              ? 'The simulated field retains phase. The intensity detector only sees its squared magnitude.'
              : 'Superimpose the two readings. Would finer sampling help?'}
        </p>
        <details>
          <summary>What forces the agreement?</summary>
          <p>
            With N identical points, the normalised intensity is the sum of N and one term 2 cos(2π f d)
            for every pair distance d, divided by N². The formula forgets which pair supplied each
            distance.
          </p>
          {pair.map((xs, i) => (
            <div key={i}>
              <small>{i ? 'B' : 'A'}　 /　 distances</small>
              <p>{distances(xs).join(' · ')}</p>
            </div>
          ))}
          <p>
            {reference
              ? 'The distances to the reference differ. Some frequencies still coincide, including zero.'
              : 'All fifteen distances agree. That settles every frequency in this ideal model, even those between the samples.'}
          </p>
          <a href="https://arxiv.org/pdf/1302.1386#page=1">Bloom’s 1977 example · source ↗</a>
        </details>
        <p>
          <a href="/now?leaf=eyes">What would a second camera settle? →</a>
        </p>
      </div>
    </div>
  );
}
