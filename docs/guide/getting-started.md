# Getting started

## Install

```sh
npm install @linkedrecords/codemirror @linkedrecords/browser @codemirror/state @codemirror/view
```

The package is published as ES modules only and includes its TypeScript types.

The other three are peer dependencies, so that your application and this package use
the same copy. CodeMirror does not work with two copies of `@codemirror/state`.

The examples also use `basicSetup` from the `codemirror` package. It is optional.

## Get a record

The text is stored in a
[long text record](https://linkedrecords.com). Create one, or find an existing one by
its id:

```ts
const record = await lr.Record.createLongText('Hello world', [['$it', 'isA', 'Note']]);
```

```ts
const record = await lr.Record.find(recordId);
```

`lr` is your `LinkedRecords` client.

## Bind it to an editor

```ts
import { EditorView, basicSetup } from 'codemirror';
import { bind } from '@linkedrecords/codemirror';

const view = new EditorView({
  parent: document.querySelector('#editor')!,
  doc: await record.getValue(),
  extensions: [basicSetup],
});

const unbind = bind(view, record);
```

Create the editor with the text of the record, as above. `getValue()` also loads the
record, which has to happen before the first edit.

If somebody changes the text between `getValue()` and `bind()`, the editor catches up.

## Close the editor

```ts
unbind();
view.destroy();
```

See [Opening and closing](/guide/lifecycle) for switching between records, React and
read-only editors.
