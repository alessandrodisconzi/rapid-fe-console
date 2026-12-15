import { computed, toValue } from "vue";
import { useQuery } from "@tanstack/vue-query";
import type {
  TemplateCategoria,
  TemplateDocumentoRequestDto,
  TemplateDto,
} from "@/services/api-schema";
import { templatesService } from "@/services/_generated/templates.service";
import { templatesDocumentiService } from "@/services/_generated/templates-documenti.service";
import { keys } from "./keys";
import { hasValue, useApiMutation, type Reactive } from "./_shared";

// ── Templates ───────────────────────────────────────────────────────────
export const useTemplates = (
  categoria?: Reactive<TemplateCategoria | undefined>,
) =>
  useQuery({
    queryKey: computed(() => keys.templates.scope("list", toValue(categoria))),
    queryFn: ({ signal }) =>
      templatesService.findAll(toValue(categoria), signal),
  });

export const useTemplate = (id: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.templates.scope("detail", toValue(id))),
    queryFn: ({ signal }) =>
      templatesService.findById(toValue(id) as number, signal),
    enabled: hasValue(id),
  });

export const useTemplateByCodice = (
  codice: Reactive<string>,
  locale: Reactive<string>,
) =>
  useQuery({
    queryKey: computed(() =>
      keys.templates.scope("by-codice", {
        codice: toValue(codice),
        locale: toValue(locale),
      }),
    ),
    queryFn: ({ signal }) =>
      templatesService.findFind(toValue(codice), toValue(locale), signal),
    enabled: () => toValue(codice).length > 0 && toValue(locale).length > 0,
  });

export const useCreateTemplate = () =>
  useApiMutation(
    (body: TemplateDto) => templatesService.create(body),
    "Errore nella creazione del template",
    [keys.templates.all],
  );

export const useUpdateTemplate = () =>
  useApiMutation(
    (v: { id: number; body: TemplateDto }) =>
      templatesService.update(v.id, v.body),
    "Errore nell'aggiornamento del template",
    [keys.templates.all],
  );

export const usePatchTemplate = () =>
  useApiMutation(
    (v: { id: number; body: TemplateDto }) =>
      templatesService.patch(v.id, v.body),
    "Errore nell'aggiornamento del template",
    [keys.templates.all],
  );

export const useDeleteTemplate = () =>
  useApiMutation(
    templatesService.remove,
    "Errore nella cancellazione del template",
    [keys.templates.all],
  );

// ── Templates documenti ─────────────────────────────────────────────────
export const useTemplatesDocumenti = (
  categoria?: Reactive<TemplateCategoria | undefined>,
) =>
  useQuery({
    queryKey: computed(() =>
      keys.templates.scope("documenti", toValue(categoria)),
    ),
    queryFn: ({ signal }) =>
      templatesDocumentiService.findAll(toValue(categoria), signal),
  });

export const useCreateTemplateDocumento = () =>
  useApiMutation(
    (body: TemplateDocumentoRequestDto) =>
      templatesDocumentiService.create(body),
    "Errore nella creazione del template documento",
    [keys.templates.all],
  );

export const useDeleteTemplateDocumento = () =>
  useApiMutation(
    templatesDocumentiService.remove,
    "Errore nella cancellazione del template documento",
    [keys.templates.all],
  );
