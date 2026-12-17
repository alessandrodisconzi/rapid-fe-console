<script setup lang="ts">
import { computed } from "vue";
import { useGantt } from "./gantt-context";
import type { DateRange, GanttRow } from "./gantt-types";

const {
  tasks,
  rows,
  rowHeight,
  selectedId,
  rangeOf,
  rowIdOf,
  rowIndexOf,
  listTitle,
  collapsed,
  toggleGroup,
} = useGantt();

const fmt = new Intl.DateTimeFormat("it-IT", {
  day: "2-digit",
  month: "short",
  year: "2-digit",
});

const union = (ranges: (DateRange | undefined)[]) =>
  ranges.reduce((a, b) => {
    if (!a || !b) return a ?? b;
    return {
      start: a.start < b.start ? a.start : b.start,
      end: a.end > b.end ? a.end : b.end,
    };
  }, undefined);

/** Intervallo complessivo di ogni riga; i gruppi comprendono i figli, anche se chiusi */
const rowRanges = computed(() => {
  const byRow = new Map<string, DateRange | undefined>();
  for (const t of tasks.value) {
    const id = rowIdOf(t);
    byRow.set(id, union([byRow.get(id), rangeOf(t)]));
  }
  const rangeOfRow = (r: GanttRow): DateRange | undefined =>
    union([byRow.get(r.id), ...(r.children ?? []).map(rangeOfRow)]);
  return rows.value.map(rangeOfRow);
});

/** Riga evidenziata: quella selezionata o quella del task selezionato */
const selectedRow = computed(() => {
  const task = tasks.value.find((t) => t.id === selectedId.value);
  return task ? rowIndexOf(task) : rows.value.findIndex((r) => r.id === selectedId.value);
});

const select = (id: string) => (selectedId.value = id);
const onRowClick = (r: GanttRow) =>
  r.children ? toggleGroup(r.id) : select(r.id);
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
      :class="{
        selected: i === selectedRow,
        group: r.children,
        child: r.parentId,
      }"
      :style="{ height: `${rowHeight}px` }"
      @click="onRowClick(r)"
    >
      <button
        v-if="r.children"
        type="button"
        class="g-title g-toggle"
        :title="r.title"
        :aria-expanded="!collapsed.has(r.id)"
        @click.stop="toggleGroup(r.id)"
      >
        <span class="g-chevron" aria-hidden="true">›</span>{{ r.title }}
      </button>
      <span v-else class="g-title" :title="r.title">{{ r.title }}</span>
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
.g-row.group {
  background: var(--g-hover);
  font-weight: 600;
}
.g-row.child .g-title {
  padding-left: 1.25rem;
}
.g-toggle {
  border: 0;
  padding: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.g-chevron {
  display: inline-block;
  width: 1.25rem;
  text-align: center;
  transition: transform 0.15s;
}
.g-toggle[aria-expanded="true"] .g-chevron {
  transform: rotate(90deg);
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
