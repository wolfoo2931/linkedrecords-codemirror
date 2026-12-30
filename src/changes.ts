import type { ChangeSet, ChangeSpec, Text } from '@codemirror/state';

/**
 * LinkedRecords serializes a change as `<operations>|<added text>|<removed text>`.
 * An operation is `=` (keep), `+` (add) or `-` (remove), followed by a length in
 * base 36. This is the format sent to the server, so nothing here depends on how
 * the SDK represents a change internally.
 */

const encode = (text: string) => text.replace(/%/g, '%25').replace(/\|/g, '%7C');
const decode = (text: string) => text.replace(/%7C/gi, '|').replace(/%25/g, '%');

/** Describes `changes`, which were made to `doc`, in the format of LinkedRecords. */
export function serializeChanges(changes: ChangeSet, doc: Text): string {
  let operations = '';
  let added = '';
  let removed = '';
  let position = 0;

  const push = (symbol: string, length: number) => {
    if (length > 0) operations += symbol + length.toString(36);
  };

  changes.iterChanges((from, to, _fromB, _toB, inserted) => {
    push('=', from - position);
    push('-', to - from);
    push('+', inserted.length);

    removed += doc.sliceString(from, to);
    added += inserted.toString();
    position = to;
  });

  push('=', doc.length - position);

  return `${operations}|${encode(added)}|${encode(removed)}`;
}

/** Turns a serialized change into changes which can be dispatched to an editor. */
export function parseChanges(serialized: string): ChangeSpec[] {
  const [operations, encodedText] = serialized.split('|');
  const added = decode(encodedText);
  const changes: ChangeSpec[] = [];
  let position = 0;
  let addedPosition = 0;

  for (const [, symbol, digits] of operations.matchAll(/([=+-])([0-9a-z]+)/g)) {
    const length = parseInt(digits, 36);

    if (symbol === '+') {
      changes.push({ from: position, insert: added.slice(addedPosition, addedPosition + length) });
      addedPosition += length;
    } else {
      if (symbol === '-') changes.push({ from: position, to: position + length });
      // All positions refer to the document before the change, so additions do not count.
      position += length;
    }
  }

  return changes;
}

/** The smallest single replacement which turns `before` into `after`. */
export function replaceDifference(before: string, after: string): ChangeSpec {
  const shorter = Math.min(before.length, after.length);
  let start = 0;
  let end = 0;

  while (start < shorter && before[start] === after[start]) start++;
  while (end < shorter - start && before[before.length - 1 - end] === after[after.length - 1 - end]) end++;

  return { from: start, to: before.length - end, insert: after.slice(start, after.length - end) };
}
