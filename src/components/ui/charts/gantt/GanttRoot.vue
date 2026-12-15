<script setup lang="ts">
import { computed, onMounted, provide, ref, toRef } from "vue";
import { GANTT_KEY } from "./gantt-context";
import { startOfDay } from "./gantt-dates";
import type { DateRange, GanttRow, GanttTask, GanttZoom } from "./gantt-types";
import { useTimeline } from "./useTimeline";

const props = withDefaults(
  defineProps<{
    locale?: string;
    rowHeight?: number;
    listWidth?: number;
    readonly?: boolean;
    /** Righe (es. team) con più task ciascuna; i task indicano la riga con `rowId` */
    rows?: GanttRow[];
    listTitle?: string;
  }>(),
  {
    locale: "it-IT",
    rowHeight: 40,
    listWidth: 320,
    readonly: false,
    rows: undefined,
    listTitle: "Attività",
  },
);
const emit = defineEmits<{ taskChange: [id: string, range: DateRange] }>();

const tasks = defineModel<GanttTask[]>("tasks", { required: true });
const zoom = defineModel<GanttZoom>("zoom", { default: "week" });

const timeline = useTimeline(tasks, zoom, toRef(props, "locale"));
const selectedId = ref<string | null>(null);
const previews = ref<Record<string, DateRange>>({});
const scroller = ref<HTMLElement | null>(null);

const rows = computed<GanttRow[]>(
  () => props.rows ?? tasks.value.map((t) => ({ id: t.id, title: t.title })),
);
const rowIndexById = computed(
  () => new Map(rows.value.map((r, i) => [r.id, i])),
);
const rowIndexOf = (task: GanttTask) =>
  rowIndexById.value.get(props.rows ? (task.rowId ?? "") : task.id) ?? -1;

const rangeOf = (task: GanttTask): DateRange => previews.value[task.id] ?? task;

function updateTask(id: string, range: DateRange) {
  tasks.value = tasks.value.map((t) => (t.id === id ? { ...t, ...range } : t));
  emit("taskChange", id, range);
}

function scrollToToday() {
  const el = scroller.value;
  if (!el) return;
  const x = timeline.xOf(startOfDay(new Date()));
  el.scrollTo({
    left: Math.max(0, x - (el.clientWidth - props.listWidth) / 2),
    behavior: "smooth",
  });
}

provide(GANTT_KEY, {
  tasks,
  rows,
  rowIndexOf,
  listTitle: toRef(props, "listTitle"),
  zoom,
  timeline,
  rowHeight: toRef(props, "rowHeight"),
  listWidth: toRef(props, "listWidth"),
  readonly: toRef(props, "readonly"),
  headerHeight: 56,
  selectedId,
  previews,
  scroller,
  rangeOf,
  updateTask,
  scrollToToday,
});

onMounted(scrollToToday);
</script>

<template>
  <div class="gantt">
    <slot />
  </div>
</template>

<style scoped>
.gantt {
  --g-border: var(--p-content-border-color, #e5e7eb);
  --g-bg: var(--p-content-background, #fff);
  --g-hover: var(--p-content-hover-background, #f3f4f6);
  --g-text: var(--p-text-color, #111827);
  --g-muted: var(--p-text-muted-color, #6b7280);
  --g-accent: var(--p-primary-color, #3b82f6);
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  /* la larghezza del canvas non deve allargare i contenitori padre */
  contain: inline-size;
  gap: 0.75rem;
  height: 100%;
  color: var(--g-text);
  font-size: 0.875rem;
}
</style>
