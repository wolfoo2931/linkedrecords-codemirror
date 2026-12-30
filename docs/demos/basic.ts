import type { LongTextRecord } from '@linkedrecords/browser';
import { EditorView, basicSetup } from 'codemirror';
import { bind } from '@linkedrecords/codemirror';

export async function openEditor(parent: HTMLElement, record: LongTextRecord) {
  const view = new EditorView({
    parent,
    doc: await record.getValue(),
    extensions: [basicSetup, EditorView.lineWrapping],
  });

  const unbind = bind(view, record);

  return () => {
    unbind();
    view.destroy();
  };
}
