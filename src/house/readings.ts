export const archive =
  'https://github.com/p-toni/geometry/blob/471cebe5f4626ca024bf048a83714e52ebade973/';
export const edition = 'December 2026';

// These are retrospective readings. Each stop identifies the date or nature of its source.
export type Reading = {
  id: string;
  topic: string;
  before: string;
  title: string;
  summary: string;
  stops: [string, string, string, string][];
  question: string;
};
export const readings: Reading[] = [
  {
    id: 'limit',
    topic: 'Capacity',
    before: 'How much can I hold?',
    title: 'How much world fits?',
    summary:
      'A limit I felt in my own thinking became a claim about every finite learner. A world with just four states broke it.',
    stops: [
      [
        '11 Jan 2026',
        'Bounded Me',
        'I could get faster at recovering a relation without becoming able to hold another one in mind. In my own work, leaving things out seemed inescapable.',
        '/#research/bounded',
      ],
      [
        '24 Aug 2026 · Essay',
        'The Container',
        'Apollo’s computer ran out of core sets. The alarm made the mismatch between a particular demand and a particular capacity audible.',
        '/read/the-container',
      ],
      [
        'September · Failed claim',
        'The world in two bits',
        'Our working hypothesis said that a bounded system could never cover every possibility. Two bits can name four states. A matching sensor distinguishes them and a controller can visit them all. Both sides of the comparison are finite.',
        '/#research/finite',
      ],
      [
        '13 Sep 2026 · Decision',
        'We withdrew the chain',
        'The repaired statement needs an extra premise. Selectivity becomes unavoidable when the relevant possibilities exceed the learner’s capacity. The first line of our current thesis still leaves that comparison implicit.',
        '/now?revision',
      ],
    ],
    question: 'When I say I cannot carry the world, which part of it am I actually trying to carry?',
  },
  {
    id: 'ownership',
    topic: 'Understanding',
    before: 'Can I rebuild it alone?',
    title: 'Who became more capable?',
    summary:
      'Closing a source can reveal what a person retained. It tells us much less about how a partnership improved.',
    stops: [
      [
        '24 Jan 2026',
        'Me + AI',
        'A fast exchange could take us past the last decision I could still explain and correct. The worry was losing the ability to steer.',
        '/#research/ai',
      ],
      [
        '14 Feb 2026',
        'Geometry Over Retrieval',
        'An answer could feel familiar while it was in front of me. Closing the source made reconstruction a test of what I could do independently.',
        '/#research/rebuild',
      ],
      [
        '18 Sep 2026 · Research',
        'Dream-RSI',
        'A search system improved while its base model stayed fixed. The policy directing the work changed. That result locates a change in one computational system. It says nothing directly about a human collaborator.',
        '/#research/dream',
      ],
      [
        'Editorial comparison',
        'An example close to home',
        'AI connected a failed camera test in Fiction to an ambiguity in diffraction and built an instrument to explore it. The connection is now easier to revisit. Whether I could recognise a similar problem elsewhere remains unknown.',
        '/encounters/diffraction?pair',
      ],
    ],
    question:
      'Which discoveries do I want to be able to make on my own, and which can belong to the partnership?',
  },
  {
    id: 'cut',
    topic: 'Omission',
    before: 'What can I leave out?',
    title: 'What would make the cut wrong?',
    summary: 'A faithful copy can preserve a mistake. The harder question is what could expose it.',
    stops: [
      [
        '11 Apr 2026',
        'Allowed Ignorance',
        'Every simplification treats some differences as irrelevant. On 12 April we added that objection to two earlier essays. A map I can rebuild might already have merged the wrong things.',
        '/#research/ignorance',
      ],
      [
        '24 Aug 2026 · Essay',
        'The Cut',
        'The walkway redesign preserved the visible arrangement. The load at one connection doubled. That load gives us a test independent of how similar the drawings look.',
        '/read/the-cut',
      ],
      [
        'September · Inconclusive test',
        'A claim that survives too easily',
        'Our working claim indexed equivalence to what must be preserved. But give any arbitrary group a name and its members preserve the same name. A test invented after grouping can endorse every answer.',
        archive + 'fieldwork/probes/equivalence-indexing-vacuity.md',
      ],
      [
        'Round 001 · Formal example',
        'Four states, three answers',
        'Present observation, future distribution and a narrower prediction each license different groupings. Each question was specified before the states were grouped.',
        '/#research/states',
      ],
    ],
    question: 'Which differences have I already erased before deciding what must survive?',
  },
  {
    id: 'gate',
    topic: 'Authority',
    before: 'Did the warning arrive?',
    title: 'Who can change the decision?',
    summary:
      'Evidence can arrive too late to shape a mandate, or reach a witness who cannot stop what happens next.',
    stops: [
      [
        '01 Jul 2026',
        'The World Answers',
        'An idea needed a way to encounter a consequence outside its own account. But what would carry the answer back?',
        '/#research/world',
      ],
      [
        '24 Aug 2026 · Essay',
        'The Contact',
        'The Vasa rolled in front of witnesses. The test stopped. The decision to sail survived. Getting the signal through was only part of the problem.',
        '/read/the-contact',
      ],
      [
        'Project · Prototype',
        'Authored',
        'A request for a reversible purchase under $500 came back as a changed mandate. Keeping the original intent made it possible for the prototype to detect the substitution before approval.',
        '/work/authored',
      ],
      [
        'Project · Separate comparison',
        'Specter',
        'An approval binds to the exact action reviewed. This protects a later boundary. It cannot establish whether the mandate was already wrong by the time the reviewer saw it. The projects address different moments.',
        '/work/specter',
      ],
    ],
    question: 'Where does my account of an intention first become editable by someone else?',
  },
  {
    id: 'eyes',
    topic: 'Observation',
    before: 'Would another view help?',
    title: 'What can this instrument distinguish?',
    summary:
      'A second camera exposed a failed reconstruction. In diffraction, a whole family of measurements can leave two objects indistinguishable.',
    stops: [
      [
        'Project · Reconstruction',
        'Fiction',
        'The source camera looked convincing. A second view gave a silhouette overlap of 0.38 against a threshold of 0.80. That rejects this reconstruction. It leaves open how much a better one could recover.',
        '/work/fiction',
      ],
      [
        'Round 001 · Formal example',
        'Two worlds, one signal',
        'Two worlds give the same distribution to a coarse sensor. A more discriminating sensor separates them. The difference was present all along.',
        archive + 'fieldwork/probes/contact-channel-failure-injection.md',
      ],
      [
        'Encounter · Editorial comparison',
        'Two objects, one trace',
        'Different arrangements of six points share all fifteen pair distances. In this ideal model, their intensities agree at every frequency. Finer sampling cannot help. Adding a reference changes the measurement.',
        '/encounters/diffraction?pair',
      ],
      [
        'Encounter · Display',
        'The Crab Nebula',
        'A bright ridge can disappear into a flat patch when the display clips its brightest values. Lowering the gain can recover distinctions still in the image. It cannot recover wavelengths the instrument never recorded.',
        '/encounters/crab',
      ],
      [
        'Encounter · A different limit',
        'The missing night',
        'On 9 January 1610 clouds hid Jupiter. Here the record is silent because the observation failed. That differs from two objects giving the same reading.',
        '/encounters/jupiter',
      ],
    ],
    question: 'When I ask for a second opinion, what would make it a second measurement?',
  },
  {
    id: 'return',
    topic: 'Memory',
    before: 'What should we remember?',
    title: 'What might the map hide?',
    summary:
      'We withdrew Geometry as a theory. Could its preferences survive in the shape of this site?',
    stops: [
      [
        '15 Mar 2026',
        'Weak Geometry',
        'A map can become costly to revise precisely because its parts fit together so well. The original worry concerned a structure held in one mind.',
        '/#research/weak',
      ],
      [
        'Round 001 · Open proposal',
        'When a summary becomes an input',
        'Fieldwork proposed comparing investigators who inherit a summary with others who receive the question alone. Agreement might increase while discovery narrows. The comparison remains unrun.',
        archive + 'fieldwork/collisions/representation-changes-its-source.md',
      ],
      [
        'December 2026 · Editorial question',
        'The map itself',
        'This site rewards a change of viewpoint with a revelation. We may simply have chosen a form that suits our interests. Or that form might favour questions with elegant visual resolutions. Its appearance alone cannot decide between those accounts.',
        '/',
      ],
      [
        'An unresolved example',
        'Learning without an explicit error',
        'One update rule required no supplied mismatch. A broad enough meaning of error could still include its corrective term. We kept the ambiguity. There is no satisfying change of perspective that settles it.',
        '/#research/error',
      ],
    ],
    question: 'What has held our attention for months without becoming a question we know how to ask?',
  },
];
export const connections: Record<string, string> = {
  authored: 'gate',
  specter: 'gate',
  fiction: 'eyes',
  greenfield: 'ownership',
  'the-container': 'limit',
  'the-contact': 'gate',
  'the-curve': 'return',
  'the-cut': 'cut',
  finite: 'limit',
  close: 'limit',
  seed: 'limit',
  cut: 'cut',
  apollo: 'limit',
  contact: 'gate',
  curve: 'return',
  states: 'cut',
  rebuild: 'ownership',
  ai: 'ownership',
  dream: 'ownership',
  tool: 'ownership',
  cause: 'eyes',
  world: 'gate',
  ignorance: 'cut',
  bounded: 'limit',
  weak: 'return',
  error: 'return',
};
