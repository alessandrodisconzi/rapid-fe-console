<script setup lang="ts">
import { useGantt } from "./gantt-context";
import type { GanttZoom } from "./gantt-types";

const { zoom, scrollToToday } = useGantt();

const options: { value: GanttZoom; label: string }[] = [
  { value: "day", label: "Giorno" },
  { value: "week", label: "Settimana" },
  { value: "month", label: "Mese" },
];
const setZoom = (value: GanttZoom) => (zoom.value = value);
</script>

<template>
  <div class="g-toolbar" role="toolbar" aria-label="Controlli Gantt">
    <slot />
    <span class="g-spacer" />
    <button type="button" @click="scrollToToday">Oggi</button>
    <div class="g-zoom" role="group" aria-label="Zoom">
      <button
        v-for="o in options"
        :key="o.value"
        type="button"
        :class="{ active: zoom === o.value }"
        :aria-pressed="zoom === o.value"
        @click="setZoom(o.value)"
      >
        {{ o.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.g-toolbar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.g-spacer {
  flex: 1;
}
.g-zoom {
  display: inline-flex;
}
button {
  padding: 0.4rem 0.8rem;
  border: 1px solid var(--g-border);
  background: var(--g-bg);
  color: inherit;
  cursor: pointer;
  font: inherit;
}
button:hover {
  background: var(--g-hover);
}
button.active {
  background: var(--g-accent);
  border-color: var(--g-accent);
  color: #fff;
}
.g-zoom button:not(:first-child) {
  margin-left: -1px;
}
.g-zoom button:first-child {
  border-radius: 6px 0 0 6px;
}
.g-zoom button:last-child {
  border-radius: 0 6px 6px 0;
}
.g-toolbar > button {
  border-radius: 6px;
}
</style>
