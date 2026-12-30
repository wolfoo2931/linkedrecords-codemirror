/** Vite resolves single-file components; plain `tsc` has to be told they exist. */
declare module '*.vue' {
  import type { DefineComponent } from 'vue';

  const component: DefineComponent;
  export default component;
}
