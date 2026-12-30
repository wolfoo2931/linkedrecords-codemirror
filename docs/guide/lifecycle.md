# Opening and closing

## Stop the sync

`bind` returns a function which stops the sync in both directions. Call it before you
destroy the editor:

```ts
unbind();
view.destroy();
```

If you leave out `view.destroy()`, the editor stays usable, but its changes are not
saved anymore.

## Switch to another record

Create a new editor for each record. This also gives each text its own undo history:

```ts
let close = () => {};

async function open(recordId: string) {
  const record = await lr.Record.find(recordId);
  const doc = await record.getValue();

  close();

  const view = new EditorView({ parent, doc, extensions: [basicSetup] });
  const unbind = bind(view, record);

  close = () => {
    unbind();
    view.destroy();
  };
}
```

## React

Do the same in an effect:

```tsx
function Editor({ record }: { record: LongTextRecord }) {
  const parent = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let close = () => {};
    let closed = false;

    record.getValue().then((doc) => {
      if (closed) return;

      const view = new EditorView({ parent: parent.current!, doc, extensions: [basicSetup] });
      const unbind = bind(view, record);

      close = () => {
        unbind();
        view.destroy();
      };
    });

    return () => {
      closed = true;
      close();
    };
  }, [record]);

  return <div ref={parent} />;
}
```

## Read-only editors

An editor which cannot be edited still shows the changes of others:

```ts
import { EditorState } from '@codemirror/state';

const view = new EditorView({
  parent,
  doc: await record.getValue(),
  extensions: [basicSetup, EditorState.readOnly.of(true), EditorView.editable.of(false)],
});
```

This only affects the editor. Who may change a record is decided by the server.

## When the record is loaded again

LinkedRecords loads a record from the server again if it missed a change. The editor
then shows the text of the server.

::: warning
Changes which had not reached the server by then are lost, both in the record and in
the editor.
:::

## Two editors on one page

Give each editor its own record object. An editor treats all changes made with its
record object as its own, and would miss those of the other editor.

## Windows line endings

CodeMirror turns `\r\n` into `\n` when it reads a text. The positions in the editor
then do not match those in the record, and **edits cannot be saved**. If your records
may contain `\r\n`, for example because they come from uploaded files, do one of
these:

- Replace `\r\n` with `\n` before you create the record. This is the better choice if
  you do not have to keep the line endings.
- Tell CodeMirror to keep the text as it is:

  ```ts
  import { EditorState } from '@codemirror/state';

  extensions: [basicSetup, EditorState.lineSeparator.of('\n')],
  ```

  The editor then shows a marker for each `\r`.
