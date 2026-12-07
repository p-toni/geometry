import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BlinkPlate } from './BlinkPlate';
import { FieldNotesDialog } from './FieldNotesDialog';
import { NewObjectPlate } from './NewObjectPlate';
import { ProbePlate } from './ProbePlate';
import {
  AGENT_INTERRUPTIONS,
  CROSSINGS,
  NINE_INSTRUMENTS,
  OBJECT_PRESETS,
} from './data';
import {
  daysSinceLastEscalation,
  loadFieldNotes,
  pickNextCrossing,
  saveFieldNotes,
} from './engine';
import type {
  AgentInterruption,
  FieldNote,
  GuardId,
  PlateId,
  PredictionMark,
  ProbeId,
  RoomId,
} from './types';
import './observatory.css';

function initialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem('toni-theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage failures.
  }
  return 'light';
}

export default function ObservatoryPage() {
  const [theme, setTheme] = useState<'light' | 'dark'>(initialTheme);
  const [room, setRoom] = useState<RoomId>('blink');

  // Plate I — Blink Comparator state
  const [plateA, setPlateA] = useState<PlateId>('III');
  const [plateB, setPlateB] = useState<PlateId>('IV');
  const [unsealed, setUnsealed] = useState(false);
  const [predictions, setPredictions] = useState<Partial<Record<number, PredictionMark>>>({});

  // Plate II — Enacted Probe state
  const [probeId, setProbeId] = useState<ProbeId>('boundedness');
  const [bits, setBits] = useState<0 | 1 | 2>(1);
  const [sensorOn, setSensorOn] = useState(true);
  const [actuatorOn, setActuatorOn] = useState(false);
  const [rodSplit, setRodSplit] = useState(false);
  const [activeGuard, setActiveGuard] = useState<GuardId | null>(null);

  // Plate III — New Object, Crossings, Interruptions & Sleeve state
  const [objectText, setObjectText] = useState(OBJECT_PRESETS[0]!.text);
  const [instrumentId, setInstrumentId] = useState(NINE_INSTRUMENTS[5]!.id);
  const [circledByLens, setCircledByLens] = useState<Record<string, number>>({});
  const [crossingId, setCrossingId] = useState<string | null>(null);
  const [carriedCrossingId, setCarriedCrossingId] = useState<string | null>(null);
  const [seenCrossings, setSeenCrossings] = useState<Set<string>>(() => new Set());
  const [interruptionIdx, setInterruptionIdx] = useState<number>(-1);
  const [question, setQuestion] = useState(NINE_INSTRUMENTS[5]!.ask);
  const [saveMessage, setSaveMessage] = useState('');

  // Field Notes dialog (Codex localStorage persistence)
  const [notesOpen, setNotesOpen] = useState(false);
  const [notes, setNotes] = useState<FieldNote[]>(() =>
    loadFieldNotes(typeof window !== 'undefined' ? window.localStorage : null),
  );

  const elapsedDays = daysSinceLastEscalation();
  const activeCrossing = crossingId ? CROSSINGS.find((c) => c.id === crossingId) ?? null : null;
  const activeCarried = carriedCrossingId
    ? CROSSINGS.find((c) => c.id === carriedCrossingId) ?? null
    : null;
  const activeInterruption =
    interruptionIdx >= 0 ? AGENT_INTERRUPTIONS[interruptionIdx % AGENT_INTERRUPTIONS.length]! : null;

  useEffect(() => {
    document.title = 'The Living Observatory · toni.ltd';
    document.documentElement.classList.toggle('mono-dark-doc', theme === 'dark');
    try {
      window.localStorage.setItem('toni-theme', theme);
    } catch {
      // Ignore storage errors.
    }
    return () => {
      document.documentElement.classList.remove('mono-dark-doc');
    };
  }, [theme]);

  const handleNextCrossing = useCallback(() => {
    const { crossing, carried } = pickNextCrossing(
      objectText,
      bits,
      crossingId,
      seenCrossings,
      notes,
    );
    setCrossingId(crossing.id);
    setCarriedCrossingId(carried?.id ?? null);
    setSeenCrossings((prev) => {
      const next = new Set(prev);
      if (next.size >= CROSSINGS.length) next.clear();
      next.add(crossing.id);
      return next;
    });
    const bitPrefix = [
      'At 0 bits, every state returns the same reading.',
      'At 1 bit, 00 and 01 share a reading.',
      'At 2 bits, every state has its own reading.',
    ][bits];
    setQuestion(probeId === 'boundedness' ? `${bitPrefix} ${crossing.ask}` : crossing.ask);
    setSaveMessage('');
  }, [objectText, bits, crossingId, seenCrossings, notes, probeId]);

  const handleNextInterruption = useCallback(() => {
    setInterruptionIdx((prev) => {
      const next = prev < 0 ? 0 : (prev + 1) % AGENT_INTERRUPTIONS.length;
      const item = AGENT_INTERRUPTIONS[next]!;
      setQuestion(item.question);
      return next;
    });
    setSaveMessage('');
  }, []);

  const handleAlignInterruption = useCallback((item: AgentInterruption) => {
    setUnsealed(true);
    if (item.recommendedPair) {
      setPlateA(item.recommendedPair[0]);
      setPlateB(item.recommendedPair[1]);
    }
    if (item.recommendedProbe) {
      setProbeId(item.recommendedProbe);
    }
    setRoom(item.recommendedRoom);
  }, []);

  const handleKeepNote = useCallback(() => {
    const trimmed = question.trim();
    if (!trimmed) {
      setSaveMessage('Write a question in the sleeve to keep.');
      return;
    }
    const entry: FieldNote = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      savedAt: new Date().toISOString().slice(0, 10),
      room,
      plateA,
      plateB,
      probeId,
      bits,
      sensorOn,
      actuatorOn,
      rodSplit,
      objectText,
      instrumentId,
      circledReadingIdx:
        circledByLens[instrumentId] !== undefined && circledByLens[instrumentId] >= 0
          ? circledByLens[instrumentId]
          : null,
      crossingId,
      carriedCrossingId,
      interruptionId: activeInterruption?.id ?? null,
      question: trimmed,
    };
    const nextNotes = [entry, ...notes];
    setNotes(nextNotes);
    const persisted = saveFieldNotes(
      nextNotes,
      typeof window !== 'undefined' ? window.localStorage : null,
    );
    setSaveMessage(
      persisted
        ? 'Kept in Field notes with its exact plate, sensor setting, and sources.'
        : 'Kept for this visit (browser storage unavailable).',
    );
  }, [
    question,
    room,
    plateA,
    plateB,
    probeId,
    bits,
    sensorOn,
    actuatorOn,
    rodSplit,
    objectText,
    instrumentId,
    circledByLens,
    crossingId,
    carriedCrossingId,
    activeInterruption,
    notes,
  ]);

  const handleReopenNote = useCallback((note: FieldNote) => {
    setNotesOpen(false);
    setUnsealed(true);
    setPlateA(note.plateA);
    setPlateB(note.plateB);
    setProbeId(note.probeId);
    setBits(note.bits);
    setSensorOn(note.sensorOn);
    setActuatorOn(note.actuatorOn);
    setRodSplit(note.rodSplit);
    setObjectText(note.objectText);
    setInstrumentId(note.instrumentId);
    if (typeof note.circledReadingIdx === 'number' && note.circledReadingIdx >= 0) {
      setCircledByLens((prev) => ({
        ...prev,
        [note.instrumentId]: note.circledReadingIdx!,
      }));
    }
    setCrossingId(note.crossingId);
    setCarriedCrossingId(note.carriedCrossingId);
    if (note.interruptionId) {
      const idx = AGENT_INTERRUPTIONS.findIndex((i) => i.id === note.interruptionId);
      setInterruptionIdx(idx);
    } else {
      setInterruptionIdx(-1);
    }
    setQuestion(note.question);
    setRoom(note.room);
    setSaveMessage('Restored saved state from Field notes.');
  }, []);

  const handleDeleteNote = useCallback(
    (id: string) => {
      const next = notes.filter((n) => n.id !== id);
      setNotes(next);
      saveFieldNotes(next, typeof window !== 'undefined' ? window.localStorage : null);
    },
    [notes],
  );

  return (
    <div className="mono-root" data-theme={theme}>
      <a href="#mono-main" className="mono-skip">
        Skip to observatory
      </a>

      <header className="mono-header">
        <div className="mono-header__brand">
          <Link to="/" className="mono-brand-link">
            <b>toni.ltd</b>
          </Link>{' '}
          <span className="mono-slash" aria-hidden="true">
            /
          </span>{' '}
          <i>Observatory</i>
        </div>

        <div className="mono-header__right">
          <span className="mono-days">
            {elapsedDays} {elapsedDays === 1 ? 'day' : 'days'} since last escalation
          </span>
          <button
            type="button"
            className="mono-header__btn"
            onClick={() => setNotesOpen(true)}
          >
            Field notes{notes.length > 0 ? ` (${notes.length})` : ''} ↗
          </button>
          <button
            type="button"
            className="mono-polarity-btn"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} polarity`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} polarity`}
          >
            {theme === 'light' ? '◐' : '◑'}
          </button>
        </div>
      </header>

      <main id="mono-main" className="mono-main">
        <h1 className="mono-title">The Living Observatory</h1>

        {room === 'blink' && (
          <BlinkPlate
            plateA={plateA}
            plateB={plateB}
            unsealed={unsealed}
            predictions={predictions}
            onChangePair={(a, b) => {
              setPlateA(a);
              setPlateB(b);
            }}
            onSetPrediction={(slot, mark) =>
              setPredictions((prev) => ({
                ...prev,
                [slot]: prev[slot] === mark ? undefined : mark,
              }))
            }
            onUnseal={() => setUnsealed(true)}
            onJumpToProbe={() => setRoom('probe')}
            onJumpToObject={() => {
              setUnsealed(true);
              setRoom('object');
            }}
          />
        )}

        {room === 'probe' && (
          <ProbePlate
            probeId={probeId}
            bits={bits}
            sensorOn={sensorOn}
            actuatorOn={actuatorOn}
            rodSplit={rodSplit}
            activeGuard={activeGuard}
            onChangeProbe={setProbeId}
            onChangeBits={setBits}
            onToggleSensor={() => setSensorOn((v) => !v)}
            onToggleActuator={() => setActuatorOn((v) => !v)}
            onToggleRodSplit={() => setRodSplit((v) => !v)}
            onSelectGuard={setActiveGuard}
            onJumpToObject={() => setRoom('object')}
          />
        )}

        {room === 'object' && (
          <NewObjectPlate
            objectText={objectText}
            instrumentId={instrumentId}
            circledReadingIdx={
              circledByLens[instrumentId] !== undefined && circledByLens[instrumentId] >= 0
                ? circledByLens[instrumentId]
                : null
            }
            crossing={activeCrossing}
            carried={activeCarried}
            interruption={activeInterruption}
            question={question}
            probeId={probeId}
            bits={bits}
            saveMessage={saveMessage}
            onChangeObjectText={setObjectText}
            onSelectInstrument={setInstrumentId}
            onToggleCircleReading={(idx) =>
              setCircledByLens((prev) => ({
                ...prev,
                [instrumentId]: prev[instrumentId] === idx ? -1 : idx,
              }))
            }
            onNextCrossing={handleNextCrossing}
            onNextInterruption={handleNextInterruption}
            onAlignInterruption={handleAlignInterruption}
            onChangeQuestion={setQuestion}
            onKeepNote={handleKeepNote}
          />
        )}

        {/* Codex-style 3-column hairline monograph navigation */}
        <nav className="mono-nav" aria-label="Observatory plates">
          <button
            type="button"
            aria-current={room === 'blink' ? 'step' : undefined}
            onClick={() => setRoom('blink')}
          >
            <span className="mono-nav__num">I.</span> Blink Comparator
          </button>
          <button
            type="button"
            aria-current={room === 'probe' ? 'step' : undefined}
            onClick={() => setRoom('probe')}
          >
            <span className="mono-nav__num">II.</span> Enacted Probe
          </button>
          <button
            type="button"
            aria-current={room === 'object' ? 'step' : undefined}
            onClick={() => {
              setUnsealed(true);
              setRoom('object');
            }}
          >
            <span className="mono-nav__num">III.</span> The New Object
          </button>
        </nav>

        <footer className="mono-colophon">
          <div className="mono-ink-key" aria-label="Ink register legend">
            <span>
              <b className="mono-key-dot mono-key-dot--memory" aria-hidden="true" /> Memory (immutable)
            </span>
            <span>
              <b className="mono-key-dot mono-key-dot--commitment" aria-hidden="true" /> Commitment (earned)
            </span>
            <span>
              <b className="mono-key-dot mono-key-dot--withdrawn" aria-hidden="true" /> Withdrawn / active sensor
            </span>
            <span>
              <b className="mono-key-dot mono-key-dot--possibility" aria-hidden="true" /> Possibility (speculative)
            </span>
          </div>
          <Link to="/" className="mono-colophon__back">
            Production home (/) →
          </Link>
        </footer>
      </main>

      <FieldNotesDialog
        open={notesOpen}
        notes={notes}
        onClose={() => setNotesOpen(false)}
        onReopen={handleReopenNote}
        onDelete={handleDeleteNote}
      />
    </div>
  );
}
