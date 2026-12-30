<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { LongTextRecord } from '@linkedrecords/browser';

/**
 * Runs `docs/demos/<demo>.ts` twice, with a record of a simulated server. The slot
 * holds the same file as a code block (`<<< @/demos/<demo>.ts`), so the code on the
 * page is the code that runs.
 */
const props = defineProps<{ demo: string }>();

type Demo = { openEditor(parent: HTMLElement, record: LongTextRecord): Promise<() => void> };

const demos = import.meta.glob<Demo>('../../demos/*.ts');
const people = ['Alice', 'Bob'];

const hosts = ref<HTMLElement[]>([]);
const text = ref('');
const error = ref('');

const cleanups: (() => void)[] = [];
let unmounted = false;

onMounted(async () => {
  try {
    const load = demos[`../../demos/${props.demo}.ts`];
    if (!load) throw new Error(`There is no demo called "${props.demo}".`);

    const [{ LocalServer }, { openEditor }] = await Promise.all([import('../../../dev/local-server'), load()]);
    const server = new LocalServer('Shopping list\n\n- Milk\n- Bread\n', { latency: 400 });

    for (const host of hosts.value) {
      const record = await server.openRecord();
      if (unmounted) return;

      const close = await openEditor(host, record);
      if (unmounted) return close();
      cleanups.push(close);
    }

    const showText = () => (text.value = server.value);
    showText();
    const timer = setInterval(showText, 100);
    cleanups.push(() => clearInterval(timer));
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : String(cause);
  }
});

onBeforeUnmount(() => {
  unmounted = true;
  cleanups.forEach((cleanup) => cleanup());
});
</script>

<template>
  <div class="live-editors">
    <div class="live-editors__stage">
      <p v-if="error" class="live-editors__error">{{ error }}</p>

      <div class="live-editors__people">
        <div v-for="person in people" :key="person" class="live-editors__person">
          <p class="live-editors__label">{{ person }}</p>
          <div ref="hosts" class="live-editors__host" />
        </div>
      </div>

      <p class="live-editors__label">Record</p>
      <pre class="live-editors__text">{{ text || '—' }}</pre>
    </div>

    <div class="live-editors__code">
      <slot />
    </div>
  </div>
</template>
