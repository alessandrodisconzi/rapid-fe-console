<script setup lang="ts">
import { computed, nextTick, onMounted, provide, ref, toRef, watch } from "vue";
import { GANTT_KEY } from "./gantt-context";
import { diffDays, floorTo, startOfDay } from "./gantt-dates";
import type {
  DateRange,
  GanttFlatRow,
  GanttHighlight,
  GanttRow,
  GanttTask,
  GanttZoom,
} from "./gantt-types";
import { PX_PER_DAY, useTimeline } from "./useTimeline";

const props = withDefaults(
  defineProps<{
    locale?: string;
    rowHeight?: number;
    listWidth?: number;
    readonly?: boolean;
    /** Righe (es. team) con più task ciascuna; i task indicano la riga con `rowId` */
    rows?: GanttRow[];
    listTitle?: string;
    /** Periodi da evidenziare (es. festività, capacità ridotta) */
    highlights?: GanttHighlight[];
    /** Intervallo fisso dell'asse dei tempi; senza, si ricava dai task */
    range?: DateRange;
  }>(),
  {
    locale: "it-IT",
    rowHeight: 40,
    listWidth: 320,
    readonly: false,
    rows: undefined,
    listTitle: "Attività",
    highlights: () => [],
    range: undefined,
  },
);
const emit = defineEmits<{ taskChange: [id: string, range: DateRange] }>();

const tasks = defineModel<GanttTask[]>("tasks", { required: true });
const zoom = defineModel<GanttZoom>("zoom", { default: "week" });

const timeline = useTimeline(
  tasks,
  zoom,
  toRef(props, "locale"),
  toRef(props, "range"),
);
const selectedId = ref<string | null>(null);
const previews = ref<Record<string, DateRange>>({});
const scroller = ref<HTMLElement | null>(null);

const collapsed = ref(new Set<string>());
function toggleGroup(id: string) {
  if (!collapsed.value.delete(id)) collapsed.value.add(id);
}

const flatten = (rows: GanttRow[], parentId?: string): GanttFlatRow[] =>
  rows.flatMap((r) => [
    { ...r, parentId },
    ...(r.children && !collapsed.value.has(r.id)
      ? flatten(r.children, r.id)
      : []),
  ]);

const rows = computed<GanttFlatRow[]>(() =>
  props.rows
    ? flatten(props.rows)
    : tasks.value.map((t) => ({ id: t.id, title: t.title })),
);
const rowIndexById = computed(
  () => new Map(rows.value.map((r, i) => [r.id, i])),
);
const rowIdOf = (task: GanttTask) =>
  props.rows ? (task.rowId ?? "") : task.id;
const rowIndexOf = (task: GanttTask) =>
  rowIndexById.value.get(rowIdOf(task)) ?? -1;

const rangeOf = (task: GanttTask): DateRange => previews.value[task.id] ?? task;

function updateTask(id: string, range: DateRange) {
  tasks.value = tasks.value.map((t) => (t.id === id ? { ...t, ...range } : t));
  emit("taskChange", id, range);
}

/** Porta in vista oggi: il giorno o la settimana dall'inizio, nel mese al centro */
function showToday(behavior: ScrollBehavior) {
  const el = scroller.value;
  if (!el) return;
  const today = startOfDay(new Date());
  const left =
    zoom.value === "month"
      ? timeline.xOf(today) - (el.clientWidth - props.listWidth) / 2
      : timeline.xOf(floorTo(today, zoom.value));
  el.scrollTo({ left: Math.max(0, left), behavior });
}
const scrollToToday = () => showToday("smooth");

// Al cambio di zoom si resta sullo stesso periodo: su oggi se era in vista,
// altrimenti sul primo giorno visibile
watch(zoom, async (_, previous) => {
  const el = scroller.value;
  if (!el) return;
  const px = PX_PER_DAY[previous];
  const first = el.scrollLeft / px;
  const last = first + (el.clientWidth - props.listWidth) / px;
  const today = diffDays(timeline.range.value.start, new Date());
  await nextTick();
  if (today + 1 > first && today < last) showToday("instant");
  else el.scrollLeft = Math.floor(first) * timeline.pxPerDay.value;
});

// L'intervallo può arrivare dopo il montaggio, insieme ai dati
watch(
  () => props.range?.start.getTime(),
  () => showToday("instant"),
  { flush: "post" },
);

provide(GANTT_KEY, {
  tasks,
  rows,
  rowIdOf,
  rowIndexOf,
  rowIndexById,
  highlights: toRef(props, "highlights"),
  collapsed,
  toggleGroup,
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

onMounted(() => showToday("instant"));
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
