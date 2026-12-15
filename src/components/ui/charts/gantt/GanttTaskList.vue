<script setup lang="ts">
import { computed } from "vue";
import { useGantt } from "./gantt-context";
import type { DateRange } from "./gantt-types";

const {
  tasks,
  rows,
  rowHeight,
  selectedId,
  rangeOf,
  rowIndexOf,
  listTitle,
} = useGantt();

const fmt = new Intl.DateTimeFormat("it-IT", {
  day: "2-digit",
  month: "short",
  year: "2-digit",
});

/** Intervallo complessivo dei task di ogni riga (min inizio, max fine) */
const rowRanges = computed(() => {
  const out: (DateRange | undefined)[] = rows.value.map(() => undefined);
  for (const t of tasks.value) {
    const i = rowIndexOf(t);
    if (i < 0) continue;
    const { start, end } = rangeOf(t);
    const r = out[i];
    out[i] = r
      ? {
          start: start < r.start ? start : r.start,
          end: end > r.end ? end : r.end,
        }
      : { start, end };
  }
  return out;
});

/** Riga evidenziata: quella selezionata o quella del task selezionato */
const selectedRow = computed(() => {
  const task = tasks.value.find((t) => t.id === selectedId.value);
  return task ? rowIndexOf(task) : rows.value.findIndex((r) => r.id === selectedId.value);
});

const select = (id: string) => (selectedId.value = id);
</script>

<template>
  <div class="g-list-head">
    <span>{{ listTitle }}</span>
    <span>Inizio</span>
    <span>Fine</span>
  </div>
  <div class="g-list-body">
    <div
      v-for="(r, i) in rows"
      :key="r.id"
      class="g-row"
      :class="{ selected: i === selectedRow }"
      :style="{ height: `${rowHeight}px` }"
      @click="select(r.id)"
    >
      <span class="g-title" :title="r.title">{{ r.title }}</span>
      <span class="g-muted">{{
        rowRanges[i] ? fmt.format(rowRanges[i].start) : "—"
      }}</span>
      <span class="g-muted">{{
        rowRanges[i] ? fmt.format(rowRanges[i].end) : "—"
      }}</span>
    </div>
  </div>
</template>

<style scoped>
.g-list-head,
.g-row {
  display: grid;
  grid-template-columns: 1fr 84px 84px;
  align-items: center;
  gap: 0.5rem;
  padding: 0 0.75rem;
}
.g-list-head {
  grid-area: 1 / 1;
  position: sticky;
  top: 0;
  left: 0;
  z-index: 3;
  background: var(--g-bg);
  border-bottom: 1px solid var(--g-border);
  border-right: 1px solid var(--g-border);
  font-weight: 600;
}
.g-list-body {
  grid-area: 2 / 1;
  position: sticky;
  left: 0;
  z-index: 1;
  background: var(--g-bg);
  border-right: 1px solid var(--g-border);
}
.g-row {
  border-bottom: 1px solid var(--g-border);
  cursor: pointer;
  box-sizing: border-box;
}
.g-row:hover {
  background: var(--g-hover);
}
.g-row.selected {
  background: color-mix(in srgb, var(--g-accent) 12%, transparent);
}
.g-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.g-muted {
  color: var(--g-muted);
  font-size: 0.8rem;
}
</style>
