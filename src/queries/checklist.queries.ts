import { computed, toValue } from "vue";
import { useQuery } from "@tanstack/vue-query";
import type {
  ChecklistArticoloDto,
  ChecklistDomandaRequest,
} from "@/services/api-schema";
import { checklistArticoliService } from "@/services/_generated/checklist-articoli.service";
import { checklistDomandeService } from "@/services/_generated/checklist-domande.service";
import { checklistTemplatesService } from "@/services/_generated/checklist-templates.service";
import { keys } from "./keys";
import { hasValue, useApiMutation, type Reactive } from "./_shared";

// ── Template ────────────────────────────────────────────────────────────
export const useChecklistTemplates = () =>
  useQuery({
    queryKey: keys.checklist.scope("templates"),
    queryFn: ({ signal }) => checklistTemplatesService.findAll(signal),
  });

export const useCreateChecklistTemplate = () =>
  useApiMutation(
    checklistTemplatesService.create,
    "Errore nella creazione del template",
    [keys.checklist.all],
  );

export const useDeleteChecklistTemplate = () =>
  useApiMutation(
    checklistTemplatesService.remove,
    "Errore nella cancellazione del template",
    [keys.checklist.all],
  );

// ── Domande ─────────────────────────────────────────────────────────────
export const useChecklistDomandeByTemplate = (
  idTemplate: Reactive<number | undefined>,
) =>
  useQuery({
    queryKey: computed(() =>
      keys.checklist.scope("domande-template", toValue(idTemplate)),
    ),
    queryFn: ({ signal }) =>
      checklistDomandeService.findByTemplate(
        toValue(idTemplate) as number,
        signal,
      ),
    enabled: hasValue(idTemplate),
  });

export const useChecklistDomandeByCliente = (
  idCliente: Reactive<number | undefined>,
) =>
  useQuery({
    queryKey: computed(() =>
      keys.checklist.scope("domande-cliente", toValue(idCliente)),
    ),
    queryFn: ({ signal }) =>
      checklistDomandeService.findByCliente(
        toValue(idCliente) as number,
        signal,
      ),
    enabled: hasValue(idCliente),
  });

export const useCreateChecklistDomande = () =>
  useApiMutation(
    (body: ChecklistDomandaRequest) => checklistDomandeService.templatePost(body),
    "Errore nella creazione delle domande",
    [keys.checklist.all],
  );

export const useUpdateChecklistDomande = () =>
  useApiMutation(
    (v: { idTemplate: number; body: ChecklistDomandaRequest }) =>
      checklistDomandeService.template(v.idTemplate, v.body),
    "Errore nell'aggiornamento delle domande",
    [keys.checklist.all],
  );

// ── Checklist dell'articolo ─────────────────────────────────────────────
export const useChecklistArticolo = (
  idArticolo: Reactive<number | undefined>,
) =>
  useQuery({
    queryKey: computed(() =>
      keys.checklist.scope("articolo", toValue(idArticolo)),
    ),
    queryFn: async ({ signal }) =>
      (await checklistArticoliService.findByIdArticolo(
        toValue(idArticolo) as number,
        signal,
      )) ?? null,
    enabled: hasValue(idArticolo),
  });

// L'articolo espone lo stato di completamento della checklist → invalidiamo anche `articoli`.
const checklistAndArticoli = [keys.checklist.all, keys.articoli.all] as const;

export const useCreateChecklistArticolo = () =>
  useApiMutation(
    (body: ChecklistArticoloDto) => checklistArticoliService.create(body),
    "Errore nella creazione della checklist",
    checklistAndArticoli,
  );

export const useUpdateChecklistArticolo = () =>
  useApiMutation(
    (v: { id: number; body: ChecklistArticoloDto }) =>
      checklistArticoliService.update(v.id, v.body),
    "Errore nel salvataggio della checklist",
    checklistAndArticoli,
  );

export const useDeleteChecklistArticolo = () =>
  useApiMutation(
    checklistArticoliService.remove,
    "Errore nella cancellazione della checklist",
    checklistAndArticoli,
  );

/** Restituisce il Blob del PDF; per salvarlo: `saveBlob(blob, "checklist.pdf")`. */
export const useChecklistPdf = () =>
  useApiMutation(
    (idArticolo: number) => checklistArticoliService.findPdf(idArticolo),
    "Errore nella stampa della checklist",
  );
