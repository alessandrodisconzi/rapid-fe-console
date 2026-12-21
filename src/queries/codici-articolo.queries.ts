import { computed, toValue } from "vue";
import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/vue-query";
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
  enabled: Reactive<boolean> = true,
) =>
  useQuery({
    enabled,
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

/** Ricerca paginata a scorrimento infinito: ogni pagina caricata si accoda alle precedenti. */
export const useCodiciArticoloSearchInfinite = (
  filter: Reactive<CodiceArticoloDto>,
  /** Formato backend: ["campo,asc", "campo,desc"] */
  sort: Reactive<string[]> = [],
  size: Reactive<number> = 25,
) =>
  useInfiniteQuery({
    queryKey: computed(() =>
      keys.codiciArticolo.scope("filter-infinite", {
        filter: toValue(filter),
        sort: toValue(sort),
        size: toValue(size),
      }),
    ),
    queryFn: ({ pageParam, signal }) =>
      codiciArticoloService.findByFilter(
        toValue(filter),
        { page: pageParam, size: toValue(size), sort: toValue(sort) },
        signal,
      ),
    initialPageParam: 0,
    // page.number è zero-based: c'è una pagina successiva finché non si arriva a totalPages
    getNextPageParam: (last) => {
      const next = (last.page?.number ?? 0) + 1;
      return next < (last.page?.totalPages ?? 0) ? next : undefined;
    },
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
