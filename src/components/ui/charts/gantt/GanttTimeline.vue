<script setup lang="ts">
import { computed } from "vue";
import { useGantt } from "./gantt-context.ts";
import { startOfDay } from "./gantt-dates";
import GanttBar from "./GanttBar.vue";
import GanttDependencies from "./GanttDependencies.vue";

const { tasks, rows, rowHeight, headerHeight, timeline } = useGantt();
const { scale, width, xOf, pxPerDay } = timeline;

const todayX = computed(() => {
  const x = xOf(startOfDay(new Date()));
  return x >= 0 && x <= width.value ? x + pxPerDay.value / 2 : null;
});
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
        {{ c.label }}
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
      :class="{ weekend: c.weekend }"
      :style="{ left: `${c.x}px`, width: `${c.width}px` }"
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
  overflow: hidden;
  white-space: nowrap;
  box-sizing: border-box;
  border-left: 1px solid var(--g-border);
  color: var(--g-muted);
  font-size: 0.8rem;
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
.g-gridline.weekend {
  background: color-mix(in srgb, var(--g-muted) 8%, transparent);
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
