# How it works

LinkedRecords merges concurrent changes with
[operational transformation](https://en.wikipedia.org/wiki/Operational_transformation).
This package translates between the changes of CodeMirror and those of LinkedRecords.

## From the editor to the record

An update listener turns each change into the format of LinkedRecords and passes it to
`record.change()`. The record sends it to the server. While it waits for the answer,
it collects further changes and sends them together.

## From the record to the editor

When a change from the server arrives, the record adapts it to the changes which the
server does not know yet. The result fits the text in the editor and is dispatched as
a transaction.

## The format

A change is a string with three parts, separated by `|`: the operations, the added
text and the removed text.

```
=6-5+5|there|world
```

This keeps 6 characters, removes 5 and adds 5. It turns `Hello world` into
`Hello there`. Lengths are written in base 36, and `%` and `|` are escaped in the
texts.

It is the format in which LinkedRecords sends and stores changes, so this package does
not depend on the internals of the SDK.
