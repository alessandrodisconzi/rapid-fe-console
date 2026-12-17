/**
 * - `day`: ore lavorative di ogni giornata
 * - `week`: giorni, con le barre posizionate in base all'orario
 * - `month`: giorni interi
 */
export type GanttZoom = "day" | "week" | "month";

export interface DateRange {
  start: Date;
  /**
   * Inclusivo: l'ultimo giorno di lavoro. Con un orario diverso da mezzanotte è
   * l'istante di fine, usato dagli zoom `day` e `week`.
   */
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
  /** Testo al passaggio del mouse; default: `title` */
  tooltip?: string;
}

/**
 * Riga del Gantt (es. un team) che può contenere più task.
 * Con `children` diventa l'intestazione comprimibile di un gruppo.
 */
export interface GanttRow {
  id: string;
  title: string;
  children?: GanttRow[];
}

/** Riga visibile, dopo aver appiattito i gruppi aperti */
export interface GanttFlatRow extends GanttRow {
  parentId?: string;
}

/** Periodo evidenziato sullo sfondo */
export interface GanttHighlight extends DateRange {
  id: string;
  /** `closed`: giorni non lavorativi; `reduced`: capacità ridotta */
  variant: "closed" | "reduced";
  label: string;
  /** Righe interessate; senza, l'evidenziazione copre tutte le righe */
  rowIds?: string[];
}

export interface GanttScaleCell {
  key: string;
  label: string;
  x: number;
  width: number;
  weekend?: boolean;
}
