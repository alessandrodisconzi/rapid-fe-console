<script setup lang="ts">
import { computed, useId } from "vue";
import { useGantt } from "./gantt-context";

const { tasks, rows, rowHeight, rangeOf, rowIndexOf, timeline } = useGantt();
const { width, xOf, pxPerDay } = timeline;
const markerId = useId();
const GAP = 10;

/** Frecce finish-to-start con instradamento ortogonale */
const paths = computed(() => {
  const h = rowHeight.value;
  const byId = new Map(tasks.value.map((t) => [t.id, t]));
  const out: { key: string; d: string }[] = [];

  tasks.value.forEach((succ) => {
    const j = rowIndexOf(succ);
    if (j < 0) return;
    for (const pid of succ.dependsOn ?? []) {
      const pred = byId.get(pid);
      if (!pred || pred === succ) continue;
      const i = rowIndexOf(pred);
      if (i < 0) continue;
      const x1 = xOf(rangeOf(pred).end) + pxPerDay.value;
      const x2 = xOf(rangeOf(succ).start);
      const y1 = i * h + h / 2;
      const y2 = j * h + h / 2;
      const d =
        x2 >= x1 + GAP * 2
          ? `M${x1} ${y1} H${x1 + GAP} V${y2} H${x2}`
          : `M${x1} ${y1} H${x1 + GAP} V${y1 + (y2 > y1 ? h : -h) / 2} H${x2 - GAP} V${y2} H${x2}`;
      out.push({ key: `${pid}->${succ.id}`, d });
    }
  });
  return out;
});
</script>

<template>
  <svg
    class="g-deps"
    :width="width"
    :height="rows.length * rowHeight"
    aria-hidden="true"
  >
    <defs>
      <marker
        :id="markerId"
        viewBox="0 0 8 8"
        refX="7"
        refY="4"
        markerWidth="6"
        markerHeight="6"
        orient="auto"
      >
        <path d="M0 0 L8 4 L0 8 z" fill="currentColor" />
      </marker>
    </defs>
    <path
      v-for="p in paths"
      :key="p.key"
      :d="p.d"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      :marker-end="`url(#${markerId})`"
    />
  </svg>
</template>

<style scoped>
.g-deps {
  position: absolute;
  inset: 0;
  z-index: 1;
  color: var(--g-muted);
  pointer-events: none;
}
</style>
