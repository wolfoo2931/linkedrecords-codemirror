# @linkedrecords/codemirror

Collaborative text editing with [CodeMirror 6](https://codemirror.net) and [LinkedRecords](https://linkedrecords.com). Keeps an editor and a long text record in sync, in both directions, while several people type.

## Install

```sh
npm install @linkedrecords/codemirror @linkedrecords/browser @codemirror/state @codemirror/view
```

The package is ESM only. `codemirror`, used below for `basicSetup`, is optional.

## Usage

```ts
import { EditorView, basicSetup } from 'codemirror';
import { bind } from '@linkedrecords/codemirror';

const record = await lr.Record.find(recordId);

const view = new EditorView({
  parent: document.body,
  doc: await record.getValue(),
  extensions: [basicSetup],
});

const unbind = bind(view, record);

// when the editor is closed
unbind();
view.destroy();
```

## `bind(view, record, options?)`

| Argument | Description |
| --- | --- |
| `view` | The `EditorView`. Create it with the current text of the record. |
| `record` | A `LongTextRecord`. Its text has to be loaded, which `getValue()` does. |
| `options.onLocalChange()` | Called after each change made in this editor. |
| `options.onRemoteChange()` | Called after a change made elsewhere was applied to this editor. |

Returns a function which stops the sync in both directions.

Undo only reverts the user's own changes. The selection stays at the same text when others type.

## Limitations

- The cursors of other people are not shown.
- Records with Windows line endings (`\r\n`) need `EditorState.lineSeparator.of('\n')`. Without it, edits cannot be saved.
- Two editors on the same page need a record object each.

The [docs](./docs/index.md) cover all of this in more detail, with live demos.

## Development

```sh
npm install
npm run dev        # example app, needs no server
npm test
npm run typecheck
npm run build
npm run docs:dev   # documentation with live demos
```
