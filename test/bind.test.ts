// @vitest-environment jsdom
import { undo } from '@codemirror/commands';
import { EditorState, type Extension } from '@codemirror/state';
import { basicSetup, EditorView } from 'codemirror';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import { LocalServer } from '../dev/local-server';
import { bind, type BindOptions } from '../src/index';

const views: EditorView[] = [];

beforeAll(() => {
  // jsdom has no layout, but CodeMirror measures text.
  Range.prototype.getClientRects = () => [] as unknown as DOMRectList;
  Range.prototype.getBoundingClientRect = () => new DOMRect();
});

afterEach(() => views.splice(0).forEach((view) => view.destroy()));

async function openEditor(server: LocalServer, options?: BindOptions, extensions: Extension = []) {
  const record = await server.openRecord();
  const view = new EditorView({
    parent: document.body,
    doc: record.value,
    extensions: [basicSetup, extensions],
  });
  views.push(view);
  const unbind = bind(view, record, options);
  await Promise.resolve();

  return { record, view, unbind, text: () => view.state.sliceDoc() };
}

const type = (view: EditorView, from: number, insert: string) =>
  view.dispatch({ changes: { from, insert }, userEvent: 'input.type' });

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Waits until all messages have arrived, including those sent in response. */
async function settle(server: LocalServer) {
  do await sleep(5);
  while (server.pending > 0);
}

test('shows changes in the other editor', async () => {
  const server = new LocalServer('world');
  const alice = await openEditor(server);
  const bob = await openEditor(server);

  type(alice.view, 0, 'Hello ');
  await settle(server);
  expect(bob.text()).toBe('Hello world');

  bob.view.dispatch({ changes: [{ from: 0, to: 5, insert: 'Bye' }, { from: 11, insert: '!' }] });
  await settle(server);
  expect(alice.text()).toBe('Bye world!');
  expect(server.value).toBe('Bye world!');
});

test('merges changes made at the same time', async () => {
  const server = new LocalServer('first line\nsecond line\nthird line', { latency: 3 });
  const editors = [await openEditor(server), await openEditor(server), await openEditor(server)];

  // Everybody edits their own line, faster than the server answers.
  for (let i = 0; i < 300; i++) {
    const { view } = editors[i % 3];
    const line = view.state.doc.line((i % 3) + 1);
    const from = line.from + Math.floor(Math.random() * line.length);
    const to = Math.min(line.to, from + Math.floor(Math.random() * 3));

    view.dispatch({ changes: { from, to, insert: ['x', 'yz', '|', '%', 'ü'][i % 5] } });
    if (Math.random() < 0.5) await sleep(Math.random() * 4);
  }

  await settle(server);
  for (const editor of editors) {
    expect(editor.text()).toBe(editor.record.value);
    expect(editor.text()).toBe(server.value);
  }
});

test('undo only reverts own changes', async () => {
  const server = new LocalServer('text');
  const alice = await openEditor(server);
  const bob = await openEditor(server);

  type(alice.view, 0, 'Alice ');
  await settle(server);
  type(bob.view, bob.view.state.doc.length, ' Bob');
  await settle(server);

  undo(alice.view);
  undo(alice.view);
  await settle(server);
  expect(alice.text()).toBe('text Bob');
  expect(bob.text()).toBe('text Bob');
});

test('keeps the selection at the same text', async () => {
  const server = new LocalServer('one two');
  const alice = await openEditor(server);
  const bob = await openEditor(server);

  alice.view.dispatch({ selection: { anchor: 4, head: 7 } });
  type(bob.view, 0, 'zero ');
  await settle(server);

  const { from, to } = alice.view.state.selection.main;
  expect(alice.view.state.sliceDoc(from, to)).toBe('two');
});

test('tells local and remote changes apart', async () => {
  const server = new LocalServer('');
  const options = { onLocalChange: vi.fn(), onRemoteChange: vi.fn() };
  const alice = await openEditor(server, options);
  const bob = await openEditor(server);

  type(alice.view, 0, 'a');
  await settle(server);
  expect(options.onLocalChange).toHaveBeenCalledTimes(1);
  expect(options.onRemoteChange).toHaveBeenCalledTimes(0);

  type(bob.view, 0, 'b');
  await settle(server);
  expect(options.onLocalChange).toHaveBeenCalledTimes(1);
  expect(options.onRemoteChange).toHaveBeenCalledTimes(1);
});

test('updates read-only editors', async () => {
  const server = new LocalServer('text');
  const reader = await openEditor(server, {}, [EditorState.readOnly.of(true), EditorView.editable.of(false)]);
  const writer = await openEditor(server);

  type(writer.view, 0, 'more ');
  await settle(server);
  expect(reader.text()).toBe('more text');
});

test('stops in both directions', async () => {
  const server = new LocalServer('text');
  const alice = await openEditor(server);
  const bob = await openEditor(server);

  alice.unbind();
  alice.unbind();
  type(alice.view, 0, 'a');
  type(bob.view, 0, 'b');
  await settle(server);

  expect(alice.text()).toBe('atext');
  expect(server.value).toBe('btext');
  expect(alice.record.observers).toHaveLength(0);
});

test('can be stopped right away, and after the editor was destroyed', async () => {
  const server = new LocalServer('text');
  const record = await server.openRecord();
  const view = new EditorView({ doc: record.value });

  bind(view, record)();
  const unbind = bind(view, record);
  view.destroy();
  unbind();

  await settle(server);
  expect(record.observers).toHaveLength(0);
});

test('catches up on changes made before the editor was bound', async () => {
  const server = new LocalServer('old text');
  const record = await server.openRecord();
  const view = new EditorView({ doc: record.value });
  const other = await openEditor(server);
  views.push(view);

  type(other.view, 0, 'not so ');
  await settle(server);
  bind(view, record);
  await settle(server);
  expect(view.state.sliceDoc()).toBe('not so old text');
});

test('keeps an edit made right after binding', async () => {
  const server = new LocalServer('text');
  const record = await server.openRecord();
  const view = new EditorView({ doc: record.value });
  views.push(view);

  bind(view, record);
  type(view, 0, 'more ');
  await settle(server);
  expect(view.state.sliceDoc()).toBe('more text');
  expect(server.value).toBe('more text');
});

test('shows the text of the server when the record is loaded again', async () => {
  const server = new LocalServer('one two three');
  const onRemoteChange = vi.fn();
  const { view, record, text } = await openEditor(server, { onRemoteChange });

  view.dispatch({ selection: { anchor: 13 } });
  server.value = 'one 2 three';
  await record.load(undefined, true);
  expect(text()).toBe('one 2 three');
  expect(view.state.selection.main.head).toBe(11);
  expect(onRemoteChange).toHaveBeenCalledTimes(1);

  type(view, 0, 'zero ');
  await settle(server);
  expect(server.value).toBe('zero one 2 three');
});

test('keeps Windows line endings if the editor does', async () => {
  const server = new LocalServer('one\r\ntwo');
  const { view, text } = await openEditor(server, {}, EditorState.lineSeparator.of('\n'));

  type(view, view.state.doc.length, '!');
  await settle(server);
  expect(server.value).toBe('one\r\ntwo!');
  expect(text()).toBe('one\r\ntwo!');
});
