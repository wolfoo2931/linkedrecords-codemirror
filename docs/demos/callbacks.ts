import type { LongTextRecord } from '@linkedrecords/browser';
import { EditorView, basicSetup } from 'codemirror';
import { bind } from '@linkedrecords/codemirror';

export async function openEditor(parent: HTMLElement, record: LongTextRecord) {
  const status = document.createElement('p');
  status.textContent = 'Not changed yet';
  parent.append(status);

  const view = new EditorView({
    parent,
    doc: await record.getValue(),
    extensions: [basicSetup, EditorView.lineWrapping],
  });

  const unbind = bind(view, record, {
    onLocalChange: () => (status.textContent = 'Last changed by you'),
    onRemoteChange: () => (status.textContent = 'Last changed by somebody else'),
  });

  return () => {
    unbind();
    view.destroy();
    status.remove();
  };
}
