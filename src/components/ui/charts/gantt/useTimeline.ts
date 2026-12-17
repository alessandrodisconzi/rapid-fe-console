import { computed, type Ref } from "vue";
import {
  addDays,
  diffDays,
  floorTo,
  isMidnight,
  segments,
  WORKDAY_CELLS,
  workdayFraction,
  type DateUnit,
} from "./gantt-dates";
import type {
  DateRange,
  GanttScaleCell,
  GanttTask,
  GanttZoom,
} from "./gantt-types";

export const PX_PER_DAY: Record<GanttZoom, number> = {
  day: 960, // 80px per ora lavorativa
  week: 160,
  month: 40,
};

const SCALES: Record<
  GanttZoom,
  {
    top: [DateUnit, Intl.DateTimeFormatOptions];
    /** `hours`: le ore lavorative di ogni giorno */
    bottom: [DateUnit, Intl.DateTimeFormatOptions] | "hours";
  }
> = {
  day: {
    top: [
      "day",
      { weekday: "long", day: "numeric", month: "long", year: "numeric" },
    ],
    bottom: "hours",
  },
  week: {
    top: ["week", { day: "numeric", month: "long", year: "numeric" }],
    bottom: ["day", { weekday: "short", day: "numeric" }],
  },
  month: {
    top: ["month", { month: "long", year: "numeric" }],
    bottom: ["day", { day: "numeric" }],
  },
};

export function useTimeline(
  tasks: Ref<GanttTask[]>,
  zoom: Ref<GanttZoom>,
  locale: Ref<string>,
  /** Intervallo fisso dell'asse; senza, si ricava dai task */
  bounds: Ref<DateRange | undefined>,
) {
  const pxPerDay = computed(() => PX_PER_DAY[zoom.value]);

  // `end` qui è esclusivo
  const range = computed(() => {
    if (bounds.value)
      return { start: bounds.value.start, end: addDays(bounds.value.end, 1) };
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

  /** Nello zoom mensile le barre occupano giorni interi, l'orario non conta */
  const hourly = computed(() => zoom.value !== "month");

  const xOf = (d: Date) =>
    (diffDays(range.value.start, d) + (hourly.value ? workdayFraction(d) : 0)) *
    pxPerDay.value;

  /** Bordo destro di un intervallo che finisce in `end` (giorno incluso o istante) */
  const endXOf = (end: Date) =>
    hourly.value && !isMidnight(end)
      ? xOf(end)
      : (diffDays(range.value.start, end) + 1) * pxPerDay.value;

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
        label:
          unit === "week"
            ? fmt.formatRange(s.start, addDays(s.end, -1))
            : fmt.format(s.start),
        x: from * pxPerDay.value,
        width: (to - from) * pxPerDay.value,
        weekend: unit === "day" && [0, 6].includes(s.start.getDay()),
      };
    });
  }

  function buildHourCells(): GanttScaleCell[] {
    const { start, end } = range.value;
    const width = pxPerDay.value / WORKDAY_CELLS.length;
    return segments(start, end, "day").flatMap((day, d) =>
      WORKDAY_CELLS.map((hour, i) => ({
        key: `hour-${day.start.getTime()}-${hour}`,
        label: `${hour}:00`,
        x: d * pxPerDay.value + i * width,
        width,
      })),
    );
  }

  const scale = computed(() => {
    const { top, bottom } = SCALES[zoom.value];
    return {
      top: buildCells(top),
      bottom: bottom === "hours" ? buildHourCells() : buildCells(bottom),
    };
  });

  /** Posizione di un intervallo, limitata all'asse; undefined se è tutto fuori */
  function spanOf({ start, end }: DateRange) {
    const from = Math.max(diffDays(range.value.start, start), 0);
    const to = Math.min(diffDays(range.value.start, end) + 1, totalDays.value);
    if (to <= from) return undefined;
    return { x: from * pxPerDay.value, width: (to - from) * pxPerDay.value };
  }

  /** Sabati e domeniche, indipendenti dalla scala dello zoom */
  const weekends = computed(() =>
    segments(range.value.start, range.value.end, "week").flatMap((w) => {
      const span = spanOf({ start: addDays(w.start, 5), end: addDays(w.start, 6) });
      return span ? [{ key: w.start.getTime(), ...span }] : [];
    }),
  );

  return {
    range,
    pxPerDay,
    hourly,
    width,
    scale,
    weekends,
    xOf,
    endXOf,
    spanOf,
  };
}
