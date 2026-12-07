export type InkRegister = 'memory' | 'commitment' | 'withdrawn' | 'possibility';

export type RoomId = 'blink' | 'probe' | 'object';

export type PlateId = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI';

export type PredictionMark = 'holds' | 'narrows' | 'falls' | 'unclear';

export type ProbeId = 'boundedness' | 'dissociation' | 'cut';

export type GuardId =
  | 'relative-capacity'
  | 'independent-preservation'
  | 'rule-out-rivals'
  | 'explicit-boundaries'
  | 'open-ontology';

export type PlateLine = {
  slot: number;
  text: string;
  register: InkRegister;
  /** Optional Round-001 judgment shown when "Later ink" is enabled. */
  laterInk?: string;
  /** Optional actual Round-001 verdict category for Plate IV -> V comparison. */
  actualVerdict?: PredictionMark;
  /** Optional published essay path on toni.ltd (/read/:id). */
  siteHref?: string;
  /** Optional pinned repo file path relative to 06c32da. */
  repoPath?: string;
};

export type ArchivePlate = {
  id: PlateId;
  roman: string;
  date: string;
  title: string;
  register: InkRegister;
  sealedByDefault?: boolean;
  quote: string;
  body: string;
  sourceLabel: string;
  repoPath: string;
  siteLinks?: Array<{ label: string; href: string }>;
  lines: PlateLine[];
  /** New unpromoted object appearing on Plate VI ("the Pluto moment"). */
  newObject?: {
    text: string;
    note: string;
  };
};

export type CommitmentGuard = {
  id: GuardId;
  code: string;
  label: string;
  rule: string;
  origin: string;
  kinship: Array<{
    title: string;
    date: string;
    note: string;
    siteHref?: string;
    repoPath?: string;
  }>;
};

export type InstrumentLens = {
  id: string;
  group: 'guard' | 'ladder' | 'escalation';
  code: string;
  name: string;
  rule: string;
  register: InkRegister;
  sourceLabel: string;
  repoPath: string;
  /** Readings produced when aiming this lens at the default consciousness object (or generic framing). */
  readings: string[];
  /** Index from which picking a reading surfaces an explicit Round-001 caution. */
  cautionFromIndex?: number;
  cautionText?: string;
  ask: string;
};

export type CrossingItem = {
  id: string;
  name: string;
  sourceLabel: string;
  repoPath: string;
  siteHref?: string;
  body: string;
  ask: string;
  keywords: string[];
};

export type AgentInterruption = {
  id: string;
  kicker: string;
  title: string;
  provenance: Array<{
    label: string;
    source: string;
    siteHref?: string;
    repoPath?: string;
    fact: string;
  }>;
  speculativeBridge: string;
  question: string;
  recommendedRoom: RoomId;
  recommendedPair?: [PlateId, PlateId];
  recommendedProbe?: ProbeId;
};

export type FieldNote = {
  id: string;
  savedAt: string;
  room: RoomId;
  plateA: PlateId;
  plateB: PlateId;
  probeId: ProbeId;
  bits: 0 | 1 | 2;
  sensorOn: boolean;
  actuatorOn: boolean;
  rodSplit: boolean;
  objectText: string;
  instrumentId: string;
  circledReadingIdx?: number | null;
  crossingId: string | null;
  carriedCrossingId: string | null;
  interruptionId: string | null;
  question: string;
};
