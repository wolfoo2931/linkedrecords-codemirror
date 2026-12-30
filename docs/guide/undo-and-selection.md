# Undo and selection

## Undo

Undo reverts the changes made in this editor and leaves those of others alone. Try it
in the [demo](/#demo): type in both editors, then press
<kbd>Ctrl</kbd>+<kbd>Z</kbd> (<kbd>⌘</kbd>+<kbd>Z</kbd> on a Mac) in one of them.

There is nothing to set up. It works with CodeMirror's own `history()`, which is part
of `basicSetup`. An undo is a change like any other, so the others see it as well.

## Selection

When somebody else adds or removes text, the selection moves along with the text it
is in. If the selected text itself is deleted, the cursor stays at that place.

If somebody else types exactly at your cursor, their text appears behind it.

The selections of others are not sent, so you cannot see where they are.
