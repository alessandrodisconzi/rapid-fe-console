import { computed, toValue } from "vue";
import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/vue-query";
import type {
  ArticoloNonConformitaFilter,
  ArticoloNonConformitaRequestDto,
} from "@/services/api-schema";
import type { PageParams } from "@/services/_shared/paging";
import type { QueryOf } from "@/services/_shared/types";
import { articoliNonConformitaService } from "@/services/_generated/articoli-non-conformita.service";
import { keys } from "./keys";
import { hasValue, useApiMutation, type Reactive } from "./_shared";

// ── Letture ─────────────────────────────────────────────────────────────
/** Lista paginata: filtri e pagina nella key → refetch automatico al cambio. */
export const useNcList = (
  filter: Reactive<ArticoloNonConformitaFilter>,
  page: Reactive<PageParams> = {},
) =>
  useQuery({
    queryKey: computed(() =>
      keys.nc.scope("list", { filter: toValue(filter), page: toValue(page) }),
    ),
    queryFn: ({ signal }) =>
      articoliNonConformitaService.search(
        toValue(filter),
        toValue(page),
        signal,
      ),
    placeholderData: keepPreviousData,
    meta: { errorMessage: "Errore nel caricamento delle non conformità" },
  });

export const useNcSearchInfinite = (
  filter: Reactive<ArticoloNonConformitaFilter>,
  sort: Reactive<string[]> = [],
  size: Reactive<number> = 25,
) =>
  useInfiniteQuery({
    queryKey: computed(() =>
      keys.nc.scope("list-infinite", {
        filter: toValue(filter),
        sort: toValue(sort),
        size: toValue(size),
      }),
    ),
    queryFn: ({ pageParam, signal }) =>
      articoliNonConformitaService.search(
        toValue(filter),
        { page: pageParam, size: toValue(size), sort: toValue(sort) },
        signal,
      ),
    initialPageParam: 0,
    getNextPageParam: (last) => {
      const next = (last.page?.number ?? 0) + 1;
      return next < (last.page?.totalPages ?? 0) ? next : undefined;
    },
    meta: { errorMessage: "Errore nel caricamento delle non conformità" },
  });

export const useNc = (id: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.nc.scope("detail", toValue(id))),
    queryFn: ({ signal }) =>
      articoliNonConformitaService.findById(toValue(id) as number, signal),
    enabled: hasValue(id),
    meta: { errorMessage: "Errore nel caricamento della non conformità" },
  });

export const useNcByArticolo = (idArticolo: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.nc.scope("by-articolo", toValue(idArticolo))),
    queryFn: ({ signal }) =>
      articoliNonConformitaService.findAll(
        toValue(idArticolo) as number,
        signal,
      ),
    enabled: hasValue(idArticolo),
    meta: { errorMessage: "Errore nel caricamento delle non conformità" },
  });

export const useNcStatsByCausale = (
  query: Reactive<QueryOf<"statisticsByCausale">> = {},
) =>
  useQuery({
    queryKey: computed(() => keys.nc.scope("stats-causali", toValue(query))),
    queryFn: ({ signal }) =>
      articoliNonConformitaService.findStatsCausali(toValue(query), signal),
  });

export const useNcStatsPareto = (query: Reactive<QueryOf<"pareto">> = {}) =>
  useQuery({
    queryKey: computed(() => keys.nc.scope("stats-pareto", toValue(query))),
    queryFn: ({ signal }) =>
      articoliNonConformitaService.findStatsPareto(toValue(query), signal),
  });

// ── Scritture ───────────────────────────────────────────────────────────
// L'articolo espone il conteggio delle NC → invalidiamo anche `articoli`.
const ncAndArticoli = [keys.nc.all, keys.articoli.all] as const;

export const useCreateNc = () =>
  useApiMutation(
    (body: ArticoloNonConformitaRequestDto) =>
      articoliNonConformitaService.create(body),
    "Errore nella creazione della NC",
    ncAndArticoli,
  );

export const useUpdateNc = () =>
  useApiMutation(
    (v: { id: number; body: ArticoloNonConformitaRequestDto }) =>
      articoliNonConformitaService.update(v.id, v.body),
    "Errore nell'aggiornamento della NC",
    ncAndArticoli,
  );

export const useDeleteNc = () =>
  useApiMutation(
    articoliNonConformitaService.remove,
    "Errore nella cancellazione della NC",
    ncAndArticoli,
  );

/** Invia la segnalazione agli operatori (genera notifiche). */
export const useNotifyNc = () =>
  useApiMutation(
    articoliNonConformitaService.notify,
    "Errore nella notifica della NC",
    [keys.notifications.all],
  );
