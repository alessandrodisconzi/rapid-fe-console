<script setup lang="ts">
import GanttContent from "./GanttContent.vue";
import GanttRoot from "./GanttRoot.vue";
import GanttToolbar from "./GanttToolbar.vue";
import type {
  DateRange,
  GanttHighlight,
  GanttRow,
  GanttTask,
  GanttZoom,
} from "./gantt-types";

const props = defineProps<{
  locale?: string;
  rowHeight?: number;
  listWidth?: number;
  readonly?: boolean;
  rows?: GanttRow[];
  listTitle?: string;
  highlights?: GanttHighlight[];
  range?: DateRange;
}>();
const emit = defineEmits<{ taskChange: [id: string, range: DateRange] }>();

const tasks = defineModel<GanttTask[]>("tasks", { required: true });
const zoom = defineModel<GanttZoom>("zoom", { default: "week" });
</script>

<template>
  <GanttRoot
    v-bind="props"
    v-model:tasks="tasks"
    v-model:zoom="zoom"
    @task-change="(id, range) => emit('taskChange', id, range)"
  >
    <GanttToolbar />
    <GanttContent />
  </GanttRoot>
</template>
