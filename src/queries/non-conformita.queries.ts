import { computed, toValue } from "vue";
import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/vue-query";
import {
  ActionSubType,
  ActionType,
  NotificationType,
  PaginaName,
  type ArticoloNonConformitaFilter,
  type ArticoloNonConformitaMinimalDto,
  type ArticoloNonConformitaRequestDto,
} from "@/services/api-schema";
import type { PageParams } from "@/services/_shared/paging";
import type { QueryOf } from "@/services/_shared/types";
import { articoliNonConformitaService } from "@/services/_generated/articoli-non-conformita.service";
import { notificationsService } from "@/services/_generated/notifications.service";
import { keys } from "./keys";
import { hasValue, perOgniId, useApiMutation, type Reactive } from "./_shared";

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

export const useDeleteNcMassiva = () =>
  useApiMutation(
    (ids: number[]) =>
      perOgniId(ids, (id) => articoliNonConformitaService.remove(id)),
    "Errore nella cancellazione delle NC",
    ncAndArticoli,
  );

/**
 * Segnala una o più NC agli operatori scelti. `notify` avvisa sempre e solo gli
 * operatori assegnati alla NC: qui si crea la stessa notifica, una per ogni coppia
 * NC/operatore, senza modificare gli assegnati.
 */
export const useSegnalaNc = () =>
  useApiMutation(
    (v: {
      nonConformita: ArticoloNonConformitaMinimalDto[];
      operatori: number[];
    }) =>
      perOgniId(
        v.nonConformita.flatMap((nc) =>
          v.operatori.map((operatore) => ({ nc, operatore })),
        ),
        ({ nc, operatore }) =>
          notificationsService.action({
            notificationType: NotificationType.NC,
            userIdDestinatario: operatore,
            title: `NC su articolo ${nc.articolo?.codiceArticolo ?? ""}`.trim(),
            message: `Problema rilevato su matricola ${nc.articolo?.matricola ?? ""}`.trim(),
            actionType: ActionType.UPDATE,
            actionSubType: ActionSubType.NOTIFICATION,
            paginaName: PaginaName.NON_CONFORMITA,
            paginaId: nc.id as number,
          }),
      ),
    "Errore nell'invio della segnalazione",
    [keys.notifications.all],
  );

/** Invia la segnalazione agli operatori assegnati alla NC (genera notifiche). */
export const useNotifyNc = () =>
  useApiMutation(
    articoliNonConformitaService.notify,
    "Errore nella notifica della NC",
    [keys.notifications.all],
  );
