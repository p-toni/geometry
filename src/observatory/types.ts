export type EpistemicLayer = 'memory' | 'commitment' | 'withdrawn' | 'possibility';

export type EpochId = 'origin' | 'contact' | 'fracture' | 'horizon';

export type BasisId = 'trajectory' | 'operators' | 'displacement';

export type GuardId =
  | 'relative-capacity'
  | 'independent-preservation'
  | 'rule-out-rivals'
  | 'explicit-boundaries'
  | 'open-ontology';

export type OperatorColumn =
  | 'capacity-cut'
  | 'preservation-equiv'
  | 'access-control'
  | 'contact-verifier'
  | 'frontier-world';

export type GuardVerdict = 'illuminated' | 'fractured' | 'neutral';

export type GuardEffect = {
  verdict: Exclude<GuardVerdict, 'neutral'>;
  note: string;
};

export type ObservatoryNode = {
  id: string;
  label: string;
  shortLabel: string;
  date: string;
  epoch: EpochId;
  /** Default epistemic layer when present. */
  layer: EpistemicLayer;
  /** Optional layer override once epoch reaches 'fracture' or later (e.g. seed-v0 -> withdrawn). */
  layerAfterFracture?: EpistemicLayer;
  /** Optional short badge override (e.g. 'ATTRACTION · NOT A THESIS', 'FAILED', 'AMBIGUOUS'). */
  statusTag?: string;
  /** Status tag once epoch reaches 'fracture' or later. */
  statusTagAfterFracture?: string;
  operator: OperatorColumn;
  /** Local site route (e.g. /read/the-container) if published. */
  siteHref?: string;
  /** Repo source path relative to p-toni/geometry main. */
  repoPath?: string;
  /** One-line core statement or verbatim quote from the repository. */
  quote: string;
  /** Concise grounded context (why it mattered). */
  summary: string;
  /** How understanding moved or broke here. */
  displacement: string;
  /** Displacement note once epoch reaches 'fracture' or later. */
  displacementAfterFracture?: string;
  /** Concrete question worth bringing into the next conversation. */
  nextQuestion: string;
  /** Keywords used for matching custom perturbations cleanly. */
  keywords: string[];
  /** How each executable Round-001 commitment guard evaluates this artifact. */
  guardEffects: Partial<Record<GuardId, GuardEffect>>;
};

export type StructuralEdge = {
  id: string;
  from: string;
  to: string;
  kind: 'lineage' | 'fracture' | 'tension' | 'bridge';
  label: string;
  /** Earliest epoch when this relationship becomes visible. */
  since: EpochId;
};

export type CommitmentGuard = {
  id: GuardId;
  code: string;
  shortLabel: string;
  rule: string;
  originNote: string;
  nodeId: string;
  operator: OperatorColumn;
};

export type EpochMeta = {
  id: EpochId;
  index: number;
  code: string;
  label: string;
  span: string;
  force: 'Gravity' | 'Contact' | 'Displacement' | 'Expansion';
  summary: string;
};

export type BasisMeta = {
  id: BasisId;
  keyHint: string;
  label: string;
  subtitle: string;
  inspiration: string;
};

export type NodePosition = {
  id: string;
  x: number;
  y: number;
};

export type GuardEvaluation = {
  verdict: GuardVerdict;
  reasons: Array<{ guardId: GuardId; verdict: Exclude<GuardVerdict, 'neutral'>; note: string }>;
};

export type PerturbationPreset = {
  id: string;
  label: string;
  badge: string;
  prompt: string;
  operator: OperatorColumn;
  relatedNodeIds: string[];
  triggeredGuards: GuardId[];
  rivals: [string, string];
  question: string;
  note: string;
};

export type PerturbationResult = {
  id: string;
  prompt: string;
  label: string;
  badge: string;
  /** Strictly always 'possibility' — perturbations never alter memory or commitment. */
  layer: 'possibility';
  x: number;
  y: number;
  collidingNodes: Array<{
    nodeId: string;
    label: string;
    layer: EpistemicLayer;
    reason: string;
  }>;
  triggeredGuards: Array<{
    guardId: GuardId;
    shortLabel: string;
    pressure: string;
  }>;
  rivals: [string, string];
  question: string;
  conversationSeed: string;
};

export type EncounterItem = {
  id: string;
  title: string;
  kicker: string;
  provenance: Array<{ label: string; nodeId: string; source: string; fact: string }>;
  speculativeBridge: string;
  question: string;
  focusNodeIds: string[];
  recommendedEpoch: EpochId;
  recommendedBasis: BasisId;
  recommendedGuards: GuardId[];
};
