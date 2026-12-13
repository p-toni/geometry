import { useState } from 'react';
import { archive } from './readings';

const seed = [
  [
    'Boundedness',
    'Invariants',
    'Withdrawn',
    'A learner with limited resources might memorise a small environment in full. Even when the world exceeds its capacity, why must the response be a search for invariants? The first sentence never settled that.',
    'How much world fits?',
    '/now?leaf=limit',
  ],
  [
    'Invariants',
    'Symmetries',
    'Direction withdrawn',
    'If we specify the transformations first, we can ask what stays fixed under them. The seed went further. It made the discovery of an invariant the cause of symmetry. We had no general result establishing that order.',
    'Read the frozen wording',
    '/#research/seed',
  ],
  [
    'Symmetries',
    'Compression',
    'Conditional',
    'If the task ignores orientation, we may store a single shape for all its rotations. If it asks which way the shape points, that reduction alone loses the answer. This is an illustration of a condition, not a general account of compression.',
    'Change the task',
    '/#research/states',
  ],
  [
    'Compression',
    'Prediction & control',
    'Implication withdrawn',
    'Even a perfect forecast of a bit that never changes cannot give us a switch. A representation can lose nothing of predictive value and still leave the target entirely out of reach.',
    'Inspect the three constructions',
    '/#research/control',
  ],
  [
    'Prediction & control',
    'Revision',
    'Standard for inquiry',
    'We still want consequences to reach a decision that can change. That is a requirement we place on our own inquiry. The experiment does not establish that all learning works this way.',
    'Read the ambiguous case',
    '/#research/error',
  ],
];
const working = [
  [
    'A bounded system cannot realize, observe, or represent every possibility.',
    'Counterexample',
    'A perfect two-bit sensor in a four-state world is finite. Compare the learner’s capacity to the task. This extra premise changes the claim.',
    '/now?leaf=limit',
  ],
  [
    'Interfaces, constraints, dynamics, and history shape what becomes accessible.',
    'Too easy to fit',
    'After the fact, draw arrows only to the states we reached. The diagram will fit every possible history. What transition did the mechanism rule out before we looked?',
    archive + 'fieldwork/probes/accessibility-buckets-vacuity.md',
  ],
  [
    'Any useful equivalence is indexed by what must be preserved.',
    'Too easy to fit',
    'Name the groups after we make them. Now they all preserve their own names. We need a test that a grouping can fail.',
    '/now?leaf=cut',
  ],
  [
    'Structure may be represented, enacted, selected, or distributed.',
    'Vocabulary',
    'This list can keep alternatives visible. Its breadth is also why we cannot use it as evidence that the alternatives share a common cause.',
    archive + 'fieldwork/synthesis/002-source-closed-reconstruction.md',
  ],
  [
    'Prediction, intervention, and control require different forms of access.',
    'Narrowed',
    'We can construct finite deterministic systems in which the abilities come apart. This rules out automatic inference between them. It leaves open the conditions that might connect them.',
    '/#research/control',
  ],
  [
    'Learning requires that consequential error survive a channel and reach something that can revise.',
    'Unresolved',
    'Oja’s update needs no separately supplied mismatch. We can describe part of the update as corrective. Would calling that an error leave any possible counterexample?',
    '/#research/error',
  ],
];
export function Revision() {
  const [second, switchTo] = useState(false);
  const [i, pick] = useState(0);
  const [marked, mark] = useState(false);
  const rows = second ? working : seed;
  const row = rows[i]!;
  const panel = (
    <aside aria-live="polite" key={i + String(second)}>
      <small>
        {second ? 'Working hypothesis · verbatim' : 'Seed · editorial shorthand'}　 /　 0{i + 1}
      </small>
      <h2>{row[second ? 1 : 2]}</h2>
      <p>{row[second ? 2 : 3]}</p>
      <a href={row[second ? 3 : 5]}>{second ? 'Examine the evidence' : row[4]} ↗</a>
    </aside>
  );
  return (
    <div className="revision">
      <small>Round 001　 /　 11–13 September 2026</small>
      <h1>
        What we <i>gave up.</i>
      </h1>
      <div className="editions">
        {['I　The frozen chain', 'II　The working claims'].map((label, n) => (
          <button
            key={n}
            aria-pressed={second === !!n}
            onClick={() => {
              switchTo(!!n);
              pick(0);
            }}
          >
            {label}
          </button>
        ))}
        <button onClick={() => mark(!marked)} aria-pressed={marked}>
          {marked ? 'Hide findings' : 'Show all findings'} {marked ? '−' : '+'}
        </button>
      </div>
      <div className="proof">
        <div>
          {rows.map((item, j) => (
            <div key={item[0]}>
              <button className="clause" aria-pressed={i === j} onClick={() => pick(j)}>
                <small>0{j + 1}</small>
                <span>
                  {item[0]}
                  {!second && (
                    <>
                      {' '}
                      <em className={marked && [0, 1, 3].includes(j) ? 'broken' : ''}>→</em> {item[1]}
                    </>
                  )}
                </span>
                {marked && <small>{item[second ? 1 : 2]}</small>}
              </button>
              {i === j && <div className="nearFinding">{panel}</div>}
            </div>
          ))}
        </div>
        <div className="wideFinding">{panel}</div>
      </div>
      <div className="endnote">
        <p>
          {second
            ? 'The second text was a tool for designing tests. Its six claims did not replace the frozen seed.'
            : 'Read each arrow as a claim that the next step follows. The nouns can remain useful after the arrows disappear.'}
        </p>
        <a href={archive + 'fieldwork/' + (second ? 'working-backbone' : 'seed') + '.md'}>
          Original text ↗
        </a>
        　
        <a href={archive + 'fieldwork/synthesis/002-source-closed-reconstruction.md'}>
          Disposition ledger ↗
        </a>
        　<a href="/#research/close">13 September · Closure →</a>
      </div>
    </div>
  );
}
