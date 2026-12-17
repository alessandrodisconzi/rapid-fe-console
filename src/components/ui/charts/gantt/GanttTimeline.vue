<script setup lang="ts">
import { computed } from "vue";
import { useIntervalFn, useNow } from "@vueuse/core";
import { useGantt } from "./gantt-context.ts";
import { startOfDay } from "./gantt-dates";
import GanttBar from "./GanttBar.vue";
import GanttDependencies from "./GanttDependencies.vue";

const {
  tasks,
  rows,
  rowIndexById,
  highlights,
  rowHeight,
  headerHeight,
  listWidth,
  timeline,
} = useGantt();
const { scale, width, weekends, xOf, spanOf, pxPerDay, hourly } = timeline;

const now = useNow({ scheduler: (update) => useIntervalFn(update, 60_000) });

/** Ora attuale, oppure la metà di oggi se lo zoom non mostra gli orari */
const todayX = computed(() => {
  const x = hourly.value
    ? xOf(now.value)
    : xOf(startOfDay(now.value)) + pxPerDay.value / 2;
  return x >= 0 && x <= width.value ? x : null;
});

/** Un rettangolo per evidenziazione, o uno per ogni riga visibile interessata */
const bands = computed(() =>
  highlights.value.flatMap((h) => {
    const span = spanOf(h);
    if (!span) return [];
    const band = (key: string, top: number, height: number) => ({
      key,
      variant: h.variant,
      label: h.label,
      style: {
        left: `${span.x}px`,
        width: `${span.width}px`,
        top: `${top}px`,
        height: `${height}px`,
      },
    });
    const rowH = rowHeight.value;
    if (!h.rowIds) return [band(h.id, 0, rows.value.length * rowH)];
    return h.rowIds.flatMap((rowId) => {
      const i = rowIndexById.value.get(rowId);
      return i === undefined ? [] : [band(`${h.id}-${rowId}`, i * rowH, rowH - 1)];
    });
  }),
);
</script>

<template>
  <div class="g-time-head" :style="{ width: `${width}px` }">
    <div
      v-for="(row, i) in [scale.top, scale.bottom]"
      :key="i"
      class="g-scale-row"
      :style="{ height: `${headerHeight / 2}px` }"
    >
      <div
        v-for="c in row"
        :key="c.key"
        class="g-scale-cell"
        :class="{ weekend: c.weekend }"
        :style="{ left: `${c.x}px`, width: `${c.width}px` }"
      >
        <span class="g-scale-label" :style="{ left: `calc(${listWidth}px + 0.5rem)` }">{{
          c.label
        }}</span>
      </div>
    </div>
  </div>

  <div
    class="g-time-body"
    :style="{
      width: `${width}px`,
      height: `${rows.length * rowHeight}px`,
      '--row-h': `${rowHeight}px`,
    }"
  >
    <div
      v-for="c in scale.bottom"
      :key="c.key"
      class="g-gridline"
      :style="{ left: `${c.x}px`, width: `${c.width}px` }"
    />
    <template v-for="(r, i) in rows" :key="r.id">
      <div
        v-if="r.children"
        class="g-group-row"
        :style="{ top: `${i * rowHeight}px`, height: `${rowHeight - 1}px` }"
      />
    </template>
    <div
      v-for="w in weekends"
      :key="w.key"
      class="g-weekend"
      :style="{ left: `${w.x}px`, width: `${w.width}px` }"
    />
    <div
      v-for="b in bands"
      :key="b.key"
      class="g-band"
      :class="b.variant"
      :style="b.style"
      :title="b.label"
    />
    <div
      v-if="todayX !== null"
      class="g-today"
      :style="{ left: `${todayX}px` }"
    />
    <GanttDependencies />
    <GanttBar v-for="t in tasks" :key="t.id" :task="t" />
  </div>
</template>

<style scoped>
.g-time-head {
  grid-area: 1 / 2;
  position: sticky;
  top: 0;
  z-index: 2;
  background: var(--g-bg);
  border-bottom: 1px solid var(--g-border);
}
.g-scale-row {
  position: relative;
}
.g-scale-row + .g-scale-row {
  border-top: 1px solid var(--g-border);
}
.g-scale-cell {
  position: absolute;
  top: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  padding: 0 0.5rem;
  /* clip e non hidden: l'etichetta sticky deve seguire lo scroller */
  overflow: clip;
  white-space: nowrap;
  box-sizing: border-box;
  border-left: 1px solid var(--g-border);
  color: var(--g-muted);
  font-size: 0.8rem;
}
/* Il giorno o il mese in corso resta leggibile durante lo scorrimento */
.g-scale-label {
  position: sticky;
}
.g-time-body {
  grid-area: 2 / 2;
  position: relative;
  /* stacking context: barre/frecce restano sotto la colonna fissa */
  z-index: 0;
  background-image: repeating-linear-gradient(
    to bottom,
    transparent 0 calc(var(--row-h) - 1px),
    var(--g-border) calc(var(--row-h) - 1px) var(--row-h)
  );
}
.g-gridline {
  position: absolute;
  top: 0;
  bottom: 0;
  border-left: 1px solid var(--g-border);
  opacity: 0.6;
}
.g-group-row {
  position: absolute;
  left: 0;
  right: 0;
  background: var(--g-hover);
}
.g-weekend {
  position: absolute;
  top: 0;
  bottom: 0;
  background: color-mix(in srgb, var(--g-muted) 12%, transparent);
}
.g-band {
  position: absolute;
}
.g-band.closed {
  background: color-mix(in srgb, #ef4444 18%, transparent);
}
.g-band.reduced {
  background: repeating-linear-gradient(
    135deg,
    color-mix(in srgb, #f59e0b 55%, transparent) 0 4px,
    color-mix(in srgb, #f59e0b 20%, transparent) 4px 8px
  );
}
.g-today {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #ef4444;
  z-index: 1;
  pointer-events: none;
}
</style>
