import { computed, toValue } from "vue";
import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/vue-query";
import type { OrdineDto } from "@/services/api-schema";
import type { PageParams } from "@/services/_shared/paging";
import { ordiniService } from "@/services/_generated/ordini.service";
import { ordiniServiceDraft } from "@/services/_draft/ordini.service.draft";
import { keys } from "./keys";
import { hasValue, useApiMutation, type Reactive } from "./_shared";

export const useOrdini = () =>
  useQuery({
    queryKey: keys.ordini.scope("list"),
    queryFn: ({ signal }) => ordiniService.findAll(signal),
  });

export const useOrdine = (id: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.ordini.scope("detail", toValue(id))),
    queryFn: ({ signal }) =>
      ordiniService.findById(toValue(id) as number, signal),
    enabled: hasValue(id),
  });

export const useOrdiniSearch = (
  filter: Reactive<OrdineDto>,
  page: Reactive<PageParams> = {},
) =>
  useQuery({
    queryKey: computed(() =>
      keys.ordini.scope("search", {
        filter: toValue(filter),
        page: toValue(page),
      }),
    ),
    queryFn: ({ signal }) =>
      ordiniService.search(toValue(filter), toValue(page), signal),
    placeholderData: keepPreviousData,
  });

/** Ricerca paginata a scorrimento infinito: ogni pagina caricata si accoda alle precedenti. */
export const useOrdiniSearchInfinite = (
  filter: Reactive<OrdineDto>,
  /** Formato backend: ["campo,asc", "campo,desc"] */
  sort: Reactive<string[]> = [],
  size: Reactive<number> = 25,
) =>
  useInfiniteQuery({
    queryKey: computed(() =>
      keys.ordini.scope("search-infinite", {
        filter: toValue(filter),
        sort: toValue(sort),
        size: toValue(size),
      }),
    ),
    queryFn: ({ pageParam, signal }) =>
      ordiniServiceDraft.search(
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

export const useOrdiniByFilter = (
  params: Reactive<PageParams & { filter?: string }> = {},
) =>
  useQuery({
    queryKey: computed(() => keys.ordini.scope("search", toValue(params))),
    queryFn: ({ signal }) => ordiniService.findFilter(toValue(params), signal),
    placeholderData: keepPreviousData,
  });

// ── Scritture ───────────────────────────────────────────────────────────
// Un ordine contiene articoli (e viceversa): invalidiamo entrambi.
const ordiniAndArticoli = [keys.ordini.all, keys.articoli.all] as const;

export const useCreateOrdine = () =>
  useApiMutation(
    ordiniService.create,
    "Errore nella creazione dell'ordine",
    ordiniAndArticoli,
  );

export const useUpdateOrdine = () =>
  useApiMutation(
    (v: { id: number; body: OrdineDto }) => ordiniService.update(v.id, v.body),
    "Errore nell'aggiornamento dell'ordine",
    ordiniAndArticoli,
  );

/**
 * Cambio di stato: il backend ha solo il PUT, che sostituisce tutto l'ordine.
 * Si rilegge quindi il dettaglio aggiornato e se ne cambia solo lo stato.
 */
export const useChangeStatoOrdine = () =>
  useApiMutation(
    async (v: { id: number; stato: string }) => {
      const ordine = await ordiniService.findById(v.id);
      return ordiniService.update(v.id, { ...ordine, stato: v.stato });
    },
    "Errore nel cambio di stato dell'ordine",
    ordiniAndArticoli,
  );

export const useDeleteOrdine = () =>
  useApiMutation(
    ordiniService.remove,
    "Errore nella cancellazione dell'ordine",
    ordiniAndArticoli,
  );
