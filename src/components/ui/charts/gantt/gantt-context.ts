import { inject, type InjectionKey, type Ref } from "vue";
import type {
  DateRange,
  GanttFlatRow,
  GanttHighlight,
  GanttTask,
  GanttZoom,
} from "./gantt-types";
import type { useTimeline } from "./useTimeline";

export interface GanttContext {
  tasks: Ref<GanttTask[]>;
  /** Righe visibili: `rows` passate da fuori (appiattite), altrimenti una per task */
  rows: Ref<GanttFlatRow[]>;
  /** Id della riga in cui cade il task */
  rowIdOf: (task: GanttTask) => string;
  /** Indice della riga in cui cade il task; -1 se la riga non è visibile */
  rowIndexOf: (task: GanttTask) => number;
  rowIndexById: Ref<Map<string, number>>;
  highlights: Ref<GanttHighlight[]>;
  /** Id dei gruppi chiusi */
  collapsed: Ref<Set<string>>;
  toggleGroup: (id: string) => void;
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
