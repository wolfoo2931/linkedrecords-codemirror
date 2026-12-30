import { Annotation, Compartment, StateEffect, Transaction, type ChangeSpec } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { LongTextChange, type LongTextRecord } from '@linkedrecords/browser';
import { parseChanges, replaceDifference, serializeChanges } from './changes.js';

export type BindOptions = {
  /** Called after each change made in this editor. */
  onLocalChange?: () => void;
  /** Called after a change which was made elsewhere has been applied to this editor. */
  onRemoteChange?: () => void;
};

/** Marks the transactions of this package, so that they are not sent back. */
const received = Annotation.define<boolean>();

/**
 * Keeps an editor and a long text record in sync, in both directions.
 *
 * Returns a function which stops it. Call it before you destroy the editor.
 */
export function bind(view: EditorView, record: LongTextRecord, options: BindOptions = {}): () => void {
  const { onLocalChange, onRemoteChange } = options;
  const listener = new Compartment();
  let bound = true;
  let edited = false;

  function receive(changes: ChangeSpec) {
    view.dispatch({
      changes,
      annotations: [
        received.of(true),
        Transaction.remote.of(true),
        // Undo must only revert the user's own edits, not those of collaborators.
        Transaction.addToHistory.of(false),
      ],
    });
    onRemoteChange?.();
  }

  /** Shows the text of the record if the editor has a different one. */
  function showRecord() {
    // toText() splits lines like the editor does, so line endings alone make no difference.
    const text = view.state.toText(record.value);

    if (!text.eq(view.state.doc)) {
      receive(replaceDifference(view.state.doc.toString(), text.toString()));
    }
  }

  view.dispatch({
    effects: StateEffect.appendConfig.of(
      listener.of(
        EditorView.updateListener.of((update) => {
          if (!update.docChanged || update.transactions.some((tr) => tr.annotation(received))) return;

          edited = true;
          record.change(LongTextChange.fromString(serializeChanges(update.changes, update.startState.doc)));
          onLocalChange?.();
        }),
      ),
    ),
  });

  const subscription = record.subscribe((change?: LongTextChange, info?: object) => {
    if (!bound) return;

    if (!change) {
      // The record was loaded from the server again and may have any text now.
      showRecord();
    } else if (info) {
      receive(parseChanges(change.toString()));
    }
    // Changes without info were made with this record object, so by this editor.
  });

  // Catches up on changes which arrived after the editor was created. An edit which
  // was just made is not part of the record yet, and must not be removed.
  subscription.then(() => {
    if (bound && !edited) showRecord();
  });

  return () => {
    if (!bound) return;

    bound = false;
    view.dispatch({ effects: listener.reconfigure([]) });
    subscription.then((unsubscribe) => unsubscribe());
  };
}
