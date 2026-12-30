# Reacting to changes

`bind` takes two callbacks. They tell you whether a change came from this editor or
from somewhere else:

<LiveEditors demo="callbacks">

<<< @/demos/callbacks.ts

</LiveEditors>

- `onLocalChange` is called after each change made in this editor. It has been handed
  to the record at this point, but the server may not have received it yet.
- `onRemoteChange` is called after a change made elsewhere is visible in the editor.

Both are called without arguments. Read the text from the editor:

```ts
bind(view, record, {
  onRemoteChange: () => updatePreview(view.state.sliceDoc()),
});
```

Changes you make from code with `view.dispatch()` are local changes too. They are
sent to the others like typed text.

## In your own extensions

Changes made elsewhere carry CodeMirror's
[`Transaction.remote`](https://codemirror.net/docs/ref/#state.Transaction^remote)
annotation:

```ts
import { Transaction } from '@codemirror/state';

EditorView.updateListener.of((update) => {
  const isRemote = update.transactions.some((tr) => tr.annotation(Transaction.remote));
});
```

## Errors

This package does not report connection problems or missing permissions. Set the
handlers of your `LinkedRecords` client for that:

```ts
lr.setConnectionLostHandler(() => showMessage('You are offline.'));
lr.setAuthorizationErrorHandler(() => showMessage('You cannot edit this text.'));
```
