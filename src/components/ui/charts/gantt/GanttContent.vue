<script setup lang="ts">
import { useGantt } from "./gantt-context.ts";
import GanttTaskList from "./GanttTaskList.vue";
import GanttTimeline from "./GanttTimeline.vue";

const { scroller, listWidth, headerHeight, timeline } = useGantt();
const { width } = timeline;
// Function ref: lo scroller serve al contesto (es. "Oggi" → scrollToToday)
const setScroller = (el: unknown) => (scroller.value = el as HTMLElement | null);
</script>

<template>
  <div :ref="setScroller" class="g-scroller">
    <div
      class="g-canvas"
      :style="{
        gridTemplateColumns: `${listWidth}px ${width}px`,
        gridTemplateRows: `${headerHeight}px auto`,
      }"
    >
      <slot>
        <GanttTaskList />
        <GanttTimeline />
      </slot>
    </div>
  </div>
</template>

<style scoped>
.g-scroller {
  flex: 1;
  min-height: 0;
  min-width: 0;
  max-width: 100%;
  overflow: auto;
  border: 1px solid var(--g-border);
  border-radius: 8px;
  background: var(--g-bg);
}
.g-canvas {
  display: grid;
  width: max-content;
}
</style>
