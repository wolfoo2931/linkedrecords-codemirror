import { EditorView, basicSetup } from 'codemirror';
import { LocalServer } from '../dev/local-server';
import { bind } from '../src/index';
import './example.css';

// Two people with the same text. The server runs in this page and answers after a second.
const server = new LocalServer('Type in both editors.\n', { latency: 500 });

for (const person of ['Alice', 'Bob']) {
  const record = await server.openRecord();
  const section = document.createElement('section');
  const title = document.createElement('h2');

  title.textContent = person;
  section.append(title);
  document.querySelector('#editors')!.append(section);

  const view = new EditorView({
    parent: section,
    doc: await record.getValue(),
    extensions: [basicSetup, EditorView.lineWrapping],
  });

  bind(view, record);
}
