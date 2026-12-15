export type GanttZoom = "day" | "week" | "month";

export interface DateRange {
  start: Date;
  /** Inclusivo: l'ultimo giorno di lavoro */
  end: Date;
}

export interface GanttTask extends DateRange {
  id: string;
  title: string;
  /** 0-100 */
  progress?: number;
  color?: string;
  /** id dei predecessori (finish-to-start) */
  dependsOn?: string[];
  /** Riga su cui disegnare la barra (vedi `rows`). Senza `rows`: una riga per task. */
  rowId?: string;
}

/** Riga del Gantt (es. un team) che può contenere più task. */
export interface GanttRow {
  id: string;
  title: string;
}

export interface GanttScaleCell {
  key: string;
  label: string;
  x: number;
  width: number;
  weekend?: boolean;
}
