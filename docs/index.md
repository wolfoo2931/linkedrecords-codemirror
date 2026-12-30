# @linkedrecords/codemirror

Collaborative text editing with [CodeMirror 6](https://codemirror.net) and
[LinkedRecords](https://linkedrecords.com).

You create the editor and load the record. This package keeps the two in sync, in
both directions, while several people type.

## Try it {#demo}

Type in both editors. **Record** shows the text on the server. The server is
simulated in this page and answers slowly, so you can type in both editors before
the changes meet.

<LiveEditors demo="basic">

<<< @/demos/basic.ts

</LiveEditors>

## What you get

- **Merged changes.** People can type at the same time. LinkedRecords merges the
  changes with operational transformation.
- **Undo for your own changes.** Undo never removes what somebody else typed.
- **A selection that stays.** The cursor keeps its place in the text when others
  type above it.
- **Your editor.** You create the `EditorView` with the extensions you like. The
  package adds a single listener to it.

## What it does not do

- The cursors and selections of other people are not shown.
- It does not load or create records, and does not handle sign-in. That is what
  `@linkedrecords/browser` is for.
- It only works with long text records, not with key-value records.

[**Getting started →**](/guide/getting-started)
