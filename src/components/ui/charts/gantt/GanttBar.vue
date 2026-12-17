<script setup lang="ts">
import { computed, ref } from "vue";
import { useGantt } from "./gantt-context";
import { diffDays, isMidnight, shiftDays } from "./gantt-dates";
import type { DateRange, GanttTask } from "./gantt-types";

type Mode = "move" | "start" | "end";

const props = defineProps<{ task: GanttTask }>();
const {
  timeline,
  rowHeight,
  listWidth,
  readonly,
  previews,
  rangeOf,
  rowIndexOf,
  selectedId,
  updateTask,
} = useGantt();

const el = ref<HTMLElement | null>(null);
const range = computed(() => rangeOf(props.task));

/** Larghezza minima: anche la lavorazione più breve resta visibile */
const MIN_WIDTH = 6;
/** Sotto questa larghezza il testo non ci sta e va a destra della barra */
const MIN_LABEL_WIDTH = 80;

const left = computed(() => timeline.xOf(range.value.start));
const width = computed(() =>
  Math.max(MIN_WIDTH, timeline.endXOf(range.value.end) - left.value),
);
const labelOutside = computed(
  () => timeline.hourly.value && width.value < MIN_LABEL_WIDTH,
);

const style = computed(() => {
  const h = rowHeight.value;
  return {
    left: `${left.value}px`,
    width: `${width.value}px`,
    top: `${rowIndexOf(props.task) * h + h * 0.2}px`,
    height: `${h * 0.6}px`,
    background: props.task.color ?? "var(--g-accent)",
  };
});

function shift(r: DateRange, mode: Mode, delta: number): DateRange {
  const span = diffDays(r.start, r.end);
  if (mode === "move")
    return { start: shiftDays(r.start, delta), end: shiftDays(r.end, delta) };
  const next =
    mode === "start"
      ? { start: shiftDays(r.start, Math.min(delta, span)), end: r.end }
      : { start: r.start, end: shiftDays(r.end, Math.max(delta, -span)) };
  // Nello stesso giorno l'orario di fine può precedere quello di inizio
  const invalid =
    diffDays(next.start, next.end) === 0 &&
    !isMidnight(next.end) &&
    next.end <= next.start;
  return invalid ? r : next;
}

let drag: { mode: Mode; originX: number; range: DateRange } | null = null;

function begin(e: PointerEvent, mode: Mode) {
  if (readonly.value || e.button !== 0) return;
  el.value?.setPointerCapture(e.pointerId);
  drag = {
    mode,
    originX: e.clientX,
    range: { start: props.task.start, end: props.task.end },
  };
  selectedId.value = props.task.id;
}

function move(e: PointerEvent) {
  if (!drag) return;
  const delta = Math.round(
    (e.clientX - drag.originX) / timeline.pxPerDay.value,
  );
  previews.value[props.task.id] = shift(drag.range, drag.mode, delta);
}

function finish() {
  if (!drag) return;
  const next = previews.value[props.task.id];
  const { range: prev } = drag;
  drag = null;
  delete previews.value[props.task.id];
  if (
    next &&
    (next.start.getTime() !== prev.start.getTime() ||
      next.end.getTime() !== prev.end.getTime())
  ) {
    updateTask(props.task.id, next);
  }
}

function onKey(e: KeyboardEvent) {
  if (readonly.value || (e.key !== "ArrowLeft" && e.key !== "ArrowRight"))
    return;
  e.preventDefault();
  const delta = e.key === "ArrowLeft" ? -1 : 1;
  updateTask(
    props.task.id,
    shift(props.task, e.shiftKey ? "end" : "move", delta),
  );
}
</script>

<template>
  <div
    v-if="rowIndexOf(task) >= 0"
    ref="el"
    class="g-bar"
    :class="{
      selected: task.id === selectedId,
      readonly,
      'label-outside': labelOutside,
    }"
    role="button"
    tabindex="0"
    :aria-label="`${task.title}, avanzamento ${task.progress ?? 0}%`"
    :title="task.tooltip ?? task.title"
    :style="style"
    @pointerdown="begin($event, 'move')"
    @pointermove="move"
    @pointerup="finish"
    @pointercancel="finish"
    @keydown="onKey"
  >
    <span class="g-progress" :style="{ width: `${task.progress ?? 0}%` }" />
    <span
      class="g-label"
      :style="labelOutside ? undefined : { left: `${listWidth}px` }"
      >{{ task.title }}</span>
    <template v-if="!readonly">
      <span class="g-handle start" @pointerdown.stop="begin($event, 'start')" />
      <span class="g-handle end" @pointerdown.stop="begin($event, 'end')" />
    </template>
  </div>
</template>

<style scoped>
.g-bar {
  position: absolute;
  z-index: 2;
  display: flex;
  align-items: center;
  /* clip e non hidden: l'etichetta sticky deve seguire lo scroller */
  overflow: clip;
  border-radius: 6px;
  color: #fff;
  cursor: grab;
  user-select: none;
  touch-action: none;
  box-sizing: border-box;
}
.g-bar.label-outside {
  overflow: visible;
}
.g-bar.readonly {
  cursor: default;
}
.g-bar:active:not(.readonly) {
  cursor: grabbing;
}
.g-bar.selected,
.g-bar:focus-visible {
  outline: 2px solid var(--g-text);
  outline-offset: 1px;
}
.g-progress {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: inherit;
  background: rgb(0 0 0 / 0.25);
  pointer-events: none;
}
/* Resta leggibile anche quando l'inizio della barra è fuori vista */
.g-label {
  position: sticky;
  padding: 0 0.6rem;
  font-size: 0.8rem;
  white-space: nowrap;
  pointer-events: none;
}
.label-outside .g-label {
  position: absolute;
  left: 100%;
  padding: 0 0.3rem;
  color: var(--g-text);
}
.g-handle {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 8px;
  cursor: ew-resize;
}
.g-handle.start {
  left: 0;
}
.g-handle.end {
  right: 0;
}
.g-handle:hover {
  background: rgb(255 255 255 / 0.35);
}
</style>
