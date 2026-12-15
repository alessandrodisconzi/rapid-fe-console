import { computed, type Ref } from "vue";
import {
  addDays,
  diffDays,
  floorTo,
  segments,
  type DateUnit,
} from "./gantt-dates";
import type { GanttScaleCell, GanttTask, GanttZoom } from "./gantt-types";

export const PX_PER_DAY: Record<GanttZoom, number> = {
  day: 40,
  week: 16,
  month: 5,
};

const SCALES: Record<
  GanttZoom,
  {
    top: [DateUnit, Intl.DateTimeFormatOptions];
    bottom: [DateUnit, Intl.DateTimeFormatOptions];
  }
> = {
  day: {
    top: ["month", { month: "long", year: "numeric" }],
    bottom: ["day", { day: "numeric" }],
  },
  week: {
    top: ["month", { month: "long", year: "numeric" }],
    bottom: ["week", { day: "numeric", month: "short" }],
  },
  month: {
    top: ["year", { year: "numeric" }],
    bottom: ["month", { month: "short" }],
  },
};

export function useTimeline(
  tasks: Ref<GanttTask[]>,
  zoom: Ref<GanttZoom>,
  locale: Ref<string>,
) {
  const pxPerDay = computed(() => PX_PER_DAY[zoom.value]);

  const range = computed(() => {
    if (!tasks.value.length) {
      const today = new Date();
      return {
        start: floorTo(addDays(today, -14), "month"),
        end: addDays(today, 60),
      };
    }
    const min = Math.min(...tasks.value.map((t) => t.start.getTime()));
    const max = Math.max(...tasks.value.map((t) => t.end.getTime()));
    return {
      start: floorTo(addDays(new Date(min), -14), "month"),
      end: addDays(new Date(max), 30),
    };
  });

  const totalDays = computed(() =>
    diffDays(range.value.start, range.value.end),
  );
  const width = computed(() => totalDays.value * pxPerDay.value);

  const xOf = (d: Date) => diffDays(range.value.start, d) * pxPerDay.value;

  function buildCells([unit, format]: [
    DateUnit,
    Intl.DateTimeFormatOptions,
  ]): GanttScaleCell[] {
    const { start, end } = range.value;
    const fmt = new Intl.DateTimeFormat(locale.value, format);
    return segments(start, end, unit).map((s) => {
      const from = Math.max(diffDays(start, s.start), 0);
      const to = Math.min(diffDays(start, s.end), totalDays.value);
      return {
        key: `${unit}-${s.start.getTime()}`,
        label: fmt.format(s.start),
        x: from * pxPerDay.value,
        width: (to - from) * pxPerDay.value,
        weekend: unit === "day" && [0, 6].includes(s.start.getDay()),
      };
    });
  }

  const scale = computed(() => ({
    top: buildCells(SCALES[zoom.value].top),
    bottom: buildCells(SCALES[zoom.value].bottom),
  }));

  return { range, pxPerDay, width, scale, xOf };
}
