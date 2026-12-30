import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitepress';

const REPOSITORY = 'https://github.com/wolfoo2931/linkedrecords-codemirror';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  title: '@linkedrecords/codemirror',
  description: 'Collaborative text editing with CodeMirror 6 and LinkedRecords.',

  // For GitHub Pages, which serves the site under /linkedrecords-codemirror/.
  base: process.env.DOCS_BASE ?? '/linkedrecords-codemirror/',
  cleanUrls: true,
  lastUpdated: true,

  vite: {
    resolve: {
      // Lets the demos import the package by its name, as an application would.
      alias: [{ find: /^@linkedrecords\/codemirror$/, replacement: path('../../src/index.ts') }],
    },
  },

  themeConfig: {
    nav: [
      { text: 'Guide', link: '/guide/getting-started' },
      { text: 'Reference', link: '/reference/api' },
    ],

    sidebar: [
      {
        text: 'Introduction',
        items: [
          { text: 'What it is', link: '/' },
          { text: 'Getting started', link: '/guide/getting-started' },
        ],
      },
      {
        text: 'Guide',
        items: [
          { text: 'Reacting to changes', link: '/guide/changes' },
          { text: 'Undo and selection', link: '/guide/undo-and-selection' },
          { text: 'Opening and closing', link: '/guide/lifecycle' },
        ],
      },
      {
        text: 'Reference',
        items: [
          { text: 'API', link: '/reference/api' },
          { text: 'How it works', link: '/reference/how-it-works' },
        ],
      },
    ],

    socialLinks: [{ icon: 'github', link: REPOSITORY }],

    editLink: {
      pattern: `${REPOSITORY}/edit/main/docs/:path`,
      text: 'Edit this page on GitHub',
    },

    search: { provider: 'local' },
  },
});
