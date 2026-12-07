import { useEffect, useRef } from 'react';
import { CROSSINGS, NINE_INSTRUMENTS } from './data';
import type { FieldNote } from './types';

type Props = {
  open: boolean;
  notes: FieldNote[];
  onClose: () => void;
  onReopen: (note: FieldNote) => void;
  onDelete: (id: string) => void;
};

export function FieldNotesDialog({ open, notes, onClose, onReopen, onDelete }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="mono-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="mono-dialog__head">
        <div>
          <small className="mono-kicker">Local to this browser · replayable state</small>
          <h2 className="mono-dialog__title">Field notes</h2>
        </div>
        <button type="button" className="mono-italic-action" onClick={onClose}>
          Close ×
        </button>
      </div>

      {notes.length === 0 ? (
        <p className="mono-prose">
          A question kept from Plate III will wait here with its exact blink pair, probe sensor
          setting, instrument lens, and carried crossing — ready to reopen on a future visit.
        </p>
      ) : (
        <div className="mono-dialog__entries">
          {notes.map((n) => {
            const lens = NINE_INSTRUMENTS.find((i) => i.id === n.instrumentId);
            const cross = n.crossingId ? CROSSINGS.find((c) => c.id === n.crossingId) : null;
            return (
              <section key={n.id} className="mono-note-entry">
                <small className="mono-mono-label">
                  {n.savedAt} · Plate {n.plateA}↔{n.plateB} · {n.probeId}
                  {n.probeId === 'boundedness' ? ` (${n.bits}b)` : ''}
                  {lens ? ` · ${lens.code}` : ''}
                  {cross ? ` · ${cross.name}` : ''}
                </small>
                <p className="mono-note-entry__object">{n.objectText}</p>
                <p className="mono-note-entry__q">{n.question}</p>
                <div className="mono-note-entry__actions">
                  <button
                    type="button"
                    className="mono-italic-action"
                    onClick={() => onReopen(n)}
                  >
                    Reopen this state ↗
                  </button>
                  <button
                    type="button"
                    className="mono-text-btn"
                    onClick={() => onDelete(n.id)}
                  >
                    Remove
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </dialog>
  );
}
