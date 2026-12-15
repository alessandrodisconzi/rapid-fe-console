import { inject, type InjectionKey, type Ref } from "vue";
import type { DateRange, GanttRow, GanttTask, GanttZoom } from "./gantt-types";
import type { useTimeline } from "./useTimeline";

export interface GanttContext {
  tasks: Ref<GanttTask[]>;
  /** Righe visualizzate: `rows` passate da fuori, altrimenti una per task */
  rows: Ref<GanttRow[]>;
  /** Indice della riga in cui cade il task */
  rowIndexOf: (task: GanttTask) => number;
  /** Intestazione della prima colonna della lista */
  listTitle: Ref<string>;
  zoom: Ref<GanttZoom>;
  timeline: ReturnType<typeof useTimeline>;
  rowHeight: Ref<number>;
  listWidth: Ref<number>;
  readonly: Ref<boolean>;
  headerHeight: number;
  selectedId: Ref<string | null>;
  /** Intervalli provvisori durante drag/resize */
  previews: Ref<Record<string, DateRange>>;
  scroller: Ref<HTMLElement | null>;
  rangeOf: (task: GanttTask) => DateRange;
  updateTask: (id: string, range: DateRange) => void;
  scrollToToday: () => void;
}

export const GANTT_KEY: InjectionKey<GanttContext> = Symbol("gantt");

export function useGantt(): GanttContext {
  const ctx = inject(GANTT_KEY);
  if (!ctx)
    throw new Error("I componenti Gantt devono stare dentro <GanttRoot>");
  return ctx;
}
