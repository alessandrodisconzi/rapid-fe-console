<script setup lang="ts">
import { computed, ref } from "vue";
import { useGantt } from "./gantt-context";
import { addDays, diffDays } from "./gantt-dates";
import type { DateRange, GanttTask } from "./gantt-types";

type Mode = "move" | "start" | "end";

const props = defineProps<{ task: GanttTask }>();
const {
  timeline,
  rowHeight,
  readonly,
  previews,
  rangeOf,
  rowIndexOf,
  selectedId,
  updateTask,
} = useGantt();

const el = ref<HTMLElement | null>(null);
const range = computed(() => rangeOf(props.task));

const style = computed(() => {
  const h = rowHeight.value;
  return {
    left: `${timeline.xOf(range.value.start)}px`,
    width: `${(diffDays(range.value.start, range.value.end) + 1) * timeline.pxPerDay.value}px`,
    top: `${rowIndexOf(props.task) * h + h * 0.2}px`,
    height: `${h * 0.6}px`,
    background: props.task.color ?? "var(--g-accent)",
  };
});

function shift(r: DateRange, mode: Mode, delta: number): DateRange {
  const span = diffDays(r.start, r.end);
  if (mode === "move")
    return { start: addDays(r.start, delta), end: addDays(r.end, delta) };
  if (mode === "start")
    return { start: addDays(r.start, Math.min(delta, span)), end: r.end };
  return { start: r.start, end: addDays(r.end, Math.max(delta, -span)) };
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
    :class="{ selected: task.id === selectedId, readonly }"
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
    <span class="g-label">{{ task.title }}</span>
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
  overflow: hidden;
  border-radius: 6px;
  color: #fff;
  cursor: grab;
  user-select: none;
  touch-action: none;
  box-sizing: border-box;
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
  background: rgb(0 0 0 / 0.25);
  pointer-events: none;
}
.g-label {
  position: relative;
  padding: 0 0.6rem;
  font-size: 0.8rem;
  white-space: nowrap;
  pointer-events: none;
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
