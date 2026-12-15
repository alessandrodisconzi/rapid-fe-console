import { computed, toValue } from "vue";
import { keepPreviousData, useQuery } from "@tanstack/vue-query";
import type {
  CodiceArticoloDto,
  CodiceArticoloRequest,
} from "@/services/api-schema";
import type { PageParams } from "@/services/_shared/paging";
import { codiciArticoloService } from "@/services/_generated/codici-articolo.service";
import { keys } from "./keys";
import { hasValue, useApiMutation, type Reactive } from "./_shared";

export const useCodiciArticolo = () =>
  useQuery({
    queryKey: keys.codiciArticolo.scope("list"),
    queryFn: ({ signal }) => codiciArticoloService.findAll(signal),
  });

export const useCodiceArticolo = (id: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.codiciArticolo.scope("detail", toValue(id))),
    queryFn: ({ signal }) =>
      codiciArticoloService.findById(toValue(id) as number, signal),
    enabled: hasValue(id),
  });

export const useCodiceArticoloByCodice = (codice: Reactive<string>) =>
  useQuery({
    queryKey: computed(() =>
      keys.codiciArticolo.scope("by-codice", toValue(codice)),
    ),
    queryFn: ({ signal }) =>
      codiciArticoloService.findByCodice(toValue(codice), signal),
    enabled: () => toValue(codice).length > 0,
  });

export const useCodiciArticoloByFilter = (
  filter: Reactive<CodiceArticoloDto>,
  page: Reactive<PageParams> = {},
) =>
  useQuery({
    queryKey: computed(() =>
      keys.codiciArticolo.scope("filter", {
        filter: toValue(filter),
        page: toValue(page),
      }),
    ),
    queryFn: ({ signal }) =>
      codiciArticoloService.findByFilter(
        toValue(filter),
        toValue(page),
        signal,
      ),
    placeholderData: keepPreviousData,
  });

// ── Scritture ───────────────────────────────────────────────────────────
const codiciAndArticoli = [keys.codiciArticolo.all, keys.articoli.all] as const;

export const useCreateCodiceArticolo = () =>
  useApiMutation(
    codiciArticoloService.create,
    "Errore nella creazione del codice articolo",
    codiciAndArticoli,
  );

export const useUpdateCodiceArticolo = () =>
  useApiMutation(
    (v: { id: number; body: CodiceArticoloRequest }) =>
      codiciArticoloService.update(v.id, v.body),
    "Errore nell'aggiornamento del codice articolo",
    codiciAndArticoli,
  );

export const useDeleteCodiceArticolo = () =>
  useApiMutation(
    codiciArticoloService.remove,
    "Errore nella cancellazione del codice articolo",
    codiciAndArticoli,
  );
