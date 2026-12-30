import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';

import './live-editors.css';

import LiveEditors from './LiveEditors.vue';

export default {
  extends: DefaultTheme,

  enhanceApp({ app }) {
    app.component('LiveEditors', LiveEditors);
  },
} satisfies Theme;
