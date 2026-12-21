import { ChecklistTipo, type ChecklistDomandaDto } from "@/services/api-schema";

/** Domanda in modifica: `key` è stabile e serve a draggable e ai v-for (gli id vengono riassegnati dal backend). */
export interface ChecklistDomandaDraft {
  key: string;
  domanda: string;
  tipo: ChecklistTipo;
  obbligatorio: boolean;
}

export const CHECKLIST_TIPI: {
  value: ChecklistTipo;
  label: string;
  severity: "info" | "warn" | "success";
}[] = [
  { value: ChecklistTipo.MONTAGGIO, label: "Montaggio", severity: "info" },
  { value: ChecklistTipo.CABLAGGIO, label: "Cablaggio", severity: "warn" },
  { value: ChecklistTipo.COLLAUDO, label: "Collaudo", severity: "success" },
];

export const checklistTipo = (tipo?: ChecklistTipo) =>
  CHECKLIST_TIPI.find((t) => t.value === tipo) ?? CHECKLIST_TIPI[0]!;

let seq = 0;
const nextKey = () => `d-${++seq}`;

export const newChecklistDomandaDraft = (
  tipo: ChecklistTipo = ChecklistTipo.MONTAGGIO,
): ChecklistDomandaDraft => ({
  key: nextKey(),
  domanda: "",
  tipo,
  obbligatorio: true,
});

export const toChecklistDomandaDraft = (
  d: ChecklistDomandaDto,
): ChecklistDomandaDraft => ({
  key: nextKey(),
  domanda: d.domanda ?? "",
  tipo: d.tipo ?? ChecklistTipo.MONTAGGIO,
  obbligatorio: d.obbligatorio ?? false,
});

/** Payload per il backend: l'ordine dell'array è l'ordine delle domande, senza id (vengono riassegnati). */
export const toChecklistDomandeDto = (
  drafts: ChecklistDomandaDraft[],
): ChecklistDomandaDto[] =>
  drafts.map(({ domanda, tipo, obbligatorio }) => ({
    domanda: domanda.trim(),
    tipo,
    obbligatorio,
  }));
