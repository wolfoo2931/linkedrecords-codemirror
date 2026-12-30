# API

```ts
import { bind } from '@linkedrecords/codemirror';
import type { BindOptions } from '@linkedrecords/codemirror';
```

## `bind`

```ts
function bind(view: EditorView, record: LongTextRecord, options?: BindOptions): () => void;
```

Keeps an editor and a record in sync, in both directions, until the returned function
is called.

### `view`

An `EditorView` with the current text of the record. If the text is different, it is
replaced by that of the record.

### `record`

A `LongTextRecord` from `@linkedrecords/browser`, also exported there as
`LongTextAttribute`. It has to be loaded, for example with `getValue()`.

### `options`

| Option | Type | Description |
| --- | --- | --- |
| `onLocalChange` | `() => void` | Called after each change made in this editor. |
| `onRemoteChange` | `() => void` | Called after a change made elsewhere was applied to this editor. |

See [Reacting to changes](/guide/changes).

### Return value

A function which stops the sync. Calling it more than once does no harm. See
[Opening and closing](/guide/lifecycle).

## Transactions

Changes made elsewhere are dispatched with these annotations:

| Annotation | Value | Effect |
| --- | --- | --- |
| `Transaction.remote` | `true` | Lets extensions recognize them. |
| `Transaction.addToHistory` | `false` | Undo skips them. |

## Supported versions

| Package | Version |
| --- | --- |
| `@codemirror/state` | 6 |
| `@codemirror/view` | 6 |
| `@linkedrecords/browser` | 0.4, 0.5 |
