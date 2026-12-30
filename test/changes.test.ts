import { ChangeSet, Text } from '@codemirror/state';
import { LongTextChange } from '@linkedrecords/browser';
import { expect, test } from 'vitest';
import { parseChanges, replaceDifference, serializeChanges } from '../src/changes';

const PIECES = ['a', 'bc', ' ', '\n', 'ü', '😀', '|', '%', '%7C', '%25', '\\ref{x}', ''];

const random = (max: number) => Math.floor(Math.random() * max);
const randomText = (pieces: number) => Array.from({ length: pieces }, () => PIECES[random(PIECES.length)]).join('');
const toText = (value: string) => Text.of(value.split('\n'));

function randomChanges(length: number) {
  const changes = [];

  for (let from = random(6); from <= length; from += 1 + random(12)) {
    const to = Math.min(length, from + random(5));
    changes.push({ from, to, insert: randomText(random(3)) });
    from = to;
  }

  return ChangeSet.of(changes, length);
}

test('serializes changes in the format of LinkedRecords', () => {
  const doc = Text.of(['one | two']);
  const changes = ChangeSet.of([{ from: 0, to: 3, insert: '1%' }, { from: 4, to: 5 }], doc.length);

  expect(serializeChanges(changes, doc)).toBe('-3+2=1-1=4|1%25|one%7C');
});

test('LinkedRecords applies serialized changes with the same result as CodeMirror', () => {
  for (let i = 0; i < 1000; i++) {
    const before = randomText(40);
    const changes = randomChanges(before.length);
    if (changes.empty) continue;

    const serialized = serializeChanges(changes, toText(before));
    expect(LongTextChange.fromString(serialized).apply(before)).toBe(changes.apply(toText(before)).toString());
  }
});

test('CodeMirror applies parsed changes with the same result as LinkedRecords', () => {
  for (let i = 0; i < 1000; i++) {
    const before = randomText(40);
    const change = LongTextChange.fromDiff(before, randomText(40));
    const parsed = ChangeSet.of(parseChanges(change.toString()), before.length);

    expect(parsed.apply(toText(before)).toString()).toBe(change.apply(before));
  }
});

test('replaces only what is different', () => {
  expect(replaceDifference('one two three', 'one 2 three')).toEqual({ from: 4, to: 7, insert: '2' });
  expect(replaceDifference('aa', 'aaa')).toEqual({ from: 2, to: 2, insert: 'a' });
  expect(replaceDifference('aaa', 'aa')).toEqual({ from: 2, to: 3, insert: '' });
  expect(replaceDifference('', 'new')).toEqual({ from: 0, to: 0, insert: 'new' });
});
