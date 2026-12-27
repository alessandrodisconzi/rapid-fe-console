import { computed, toValue } from "vue";
import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/vue-query";
import type {
  ArticoloDto,
  ArticoloFilter,
  TemporalFilter,
} from "@/services/api-schema";
import type { PageParams } from "@/services/_shared/paging";
import { articoliService } from "@/services/_generated/articoli.service";
import { keys } from "./keys";
import { cloneDeep } from "lodash-es";
import {
  DEFAULT_DEBOUNCE_MS,
  hasValue,
  useApiMutation,
  useDebouncedValue,
  type Reactive,
} from "./_shared";

// ── Letture ─────────────────────────────────────────────────────────────
export const useArticoli = (
  filter: Reactive<ArticoloFilter>,
  page: Reactive<PageParams> = {},
) =>
  useQuery({
    queryKey: computed(() =>
      keys.articoli.scope("list", {
        filter: toValue(filter),
        page: toValue(page),
      }),
    ),
    queryFn: ({ signal }) =>
      articoliService.findAll(toValue(filter), toValue(page), signal),
    placeholderData: keepPreviousData,
  });

export const useArticoliSearchInfinite = (
  filter: Reactive<ArticoloFilter>,
  sort: Reactive<string[]> = [],
  size: Reactive<number> = 25,
) =>
  useInfiniteQuery({
    queryKey: computed(() =>
      keys.articoli.scope("list-infinite", {
        filter: toValue(filter),
        sort: toValue(sort),
        size: toValue(size),
      }),
    ),
    queryFn: ({ pageParam, signal }) =>
      articoliService.findAll(
        toValue(filter),
        { page: pageParam, size: toValue(size), sort: toValue(sort) },
        signal,
      ),
    initialPageParam: 0,
    getNextPageParam: (last) => {
      const next = (last.page?.number ?? 0) + 1;
      return next < (last.page?.totalPages ?? 0) ? next : undefined;
    },
  });

/** Storico: debounce sui filtri (digitazione), il cambio pagina resta immediato. */
export const useArticoliStorico = (
  filter: Reactive<ArticoloFilter>,
  page: Reactive<PageParams> = {},
  debounceMs: Reactive<number> = DEFAULT_DEBOUNCE_MS,
) => {
  // copia profonda: traccia anche le modifiche ai campi annidati del filtro
  const debouncedFilter = useDebouncedValue(
    () => cloneDeep(toValue(filter)),
    debounceMs,
  );
  return useQuery({
    queryKey: computed(() =>
      keys.articoli.scope("storico", {
        filter: debouncedFilter.value,
        page: toValue(page),
      }),
    ),
    queryFn: ({ signal }) =>
      articoliService.findStorico(debouncedFilter.value, toValue(page), signal),
    placeholderData: keepPreviousData,
  });
};

export const useArticolo = (id: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.articoli.scope("detail", toValue(id))),
    queryFn: ({ signal }) =>
      articoliService.findById(toValue(id) as number, signal),
    enabled: hasValue(id),
  });

export const useStatsProduzione = (
  query: Reactive<QueryOf<"statisticheProduzione">> = {},
) =>
  useQuery({
    queryKey: computed(() =>
      keys.articoli.scope("statsProduzione", toValue(query)),
    ),
    queryFn: ({ signal }) =>
      articoliService.findStatsProduzione(toValue(query), signal),
    placeholderData: keepPreviousData,
  });

/** Factory per le liste paginate "dashboard" (stessa forma, endpoint diverso). */
const pagedList =
  <T>(
    scope: keyof typeof scopes,
    fetcher: (page: PageParams, signal?: AbortSignal) => Promise<T>,
  ) =>
  (page: Reactive<PageParams> = {}) => {
    const { permesso } = scopes[scope];
    const { isAuthorized } = useAuthorization();
    return useQuery({
      queryKey: computed(() => keys.articoli.scope(scope, toValue(page))),
      queryFn: ({ signal }) => fetcher(toValue(page), signal),
      placeholderData: keepPreviousData,
      enabled: () => isAuthorized(permesso),
    });
  };

const scopes = {
  ultimiLavorati: {
    permesso: Permessi.DASHBOARD.ULTIMI_ARTICOLI_LAVORATI,
  },
  senzaDataRichiesta: {
    permesso: Permessi.DASHBOARD.ARTICOLI_SENZA_DATA_RICHIESTA,
  },
  senzaDataOrdine: {
    permesso: Permessi.DASHBOARD.ARTICOLI_SENZA_DATA_ORDINE,
  },
  scaduti: {
    permesso: Permessi.DASHBOARD.ARTICOLI_SCADUTI,
  },
  daStimare: {
    permesso: Permessi.DASHBOARD.ARTICOLI_DA_STIMARE,
  },
};

export const useUltimiLavorati = pagedList(
  "ultimiLavorati",
  articoliService.findUltimiLavorati,
);
export const useSenzaDataRichiesta = pagedList(
  "senzaDataRichiesta",
  articoliService.findSenzaDataRichiesta,
);
export const useSenzaDataOrdine = pagedList(
  "senzaDataOrdine",
  articoliService.findSenzaDataOrdine,
);
export const useScaduti = pagedList("scaduti", articoliService.findScaduti);
export const useDaStimare = pagedList(
  "daStimare",
  articoliService.findDaStimare,
);

// ── Contatori ───────────────────────────────────────────────────────────

const counters = {
  ultimiLavorati: {
    fn: articoliService.countUltimiLavorati,
    permesso: Permessi.DASHBOARD.ARTICOLI_IN_LAVORAZIONE,
  },
  nuoviInseriti: {
    fn: articoliService.countNuoviInseriti,
    permesso: Permessi.DASHBOARD.ARTICOLI_INSERITI,
  },
  inScadenza: {
    fn: articoliService.countInScadenza,
    permesso: Permessi.DASHBOARD.ARTICOLI_IN_SCADENZA,
  },
  evasi: {
    fn: articoliService.countEvasi,
    permesso: Permessi.DASHBOARD.ARTICOLI_EVASI,
  },
} as const;

export type CounterKind = keyof typeof counters;

export const useArticoliCounter = (
  kind: keyof typeof counters,
  temporalFilter: Reactive<TemporalFilter>,
) => {
  const { fn, permesso } = counters[kind];
  const { isAuthorized } = useAuthorization();
  return useQuery({
    queryKey: computed(() =>
      keys.articoli.scope("counter", {
        kind,
        temporalFilter: toValue(temporalFilter),
      }),
    ),
    queryFn: ({ signal }) => fn(toValue(temporalFilter), signal),
    enabled: () => isAuthorized(permesso),
    refetchInterval: import.meta.env.VITE_INTERVAL_REFRESH,
  });
};

export const useArticoliInLavorazione = (
  enabled: MaybeRefOrGetter<boolean> = true,
) =>
  useQuery({
    queryKey: keys.articoli.scope("counter", { kind: "inLavorazione" }),
    queryFn: ({ signal }) => articoliService.countInLavorazione(signal),
    enabled: () => toValue(enabled),
    refetchInterval: import.meta.env.VITE_INTERVAL_REFRESH,
  });

// ── Scritture ───────────────────────────────────────────────────────────
// Ordine e articoli si riflettono a vicenda (conteggi, stati): invalidiamo entrambi.
const articoliAndOrdini = [keys.articoli.all, keys.ordini.all] as const;

export const useCreateArticolo = () =>
  useApiMutation(
    articoliService.create,
    "Errore nella creazione dell'articolo",
    articoliAndOrdini,
  );

export const useUpdateArticolo = () =>
  useApiMutation(
    (v: { id: number; body: ArticoloDto }) =>
      articoliService.update(v.id, v.body),
    "Errore nell'aggiornamento dell'articolo",
    articoliAndOrdini,
  );

export const usePatchArticolo = () =>
  useApiMutation(
    (v: { id: number; body: ArticoloDto }) =>
      articoliService.patch(v.id, v.body),
    "Errore nell'aggiornamento dell'articolo",
    articoliAndOrdini,
  );

export const useDeleteArticolo = () =>
  useApiMutation(
    articoliService.remove,
    "Errore nella cancellazione dell'articolo",
    articoliAndOrdini,
  );

/**
 * Il backend non ha endpoint bulk per modifica e cancellazione: una chiamata per id,
 * con un solo errore (globale) se falliscono tutte e il conteggio dei falliti altrimenti.
 */
const perOgniId = async (
  ids: number[],
  fn: (id: number) => Promise<unknown>,
) => {
  const results = await Promise.allSettled(ids.map(fn));
  const falliti = results.filter(
    (r): r is PromiseRejectedResult => r.status === "rejected",
  );
  if (falliti.length > 0 && falliti.length === ids.length)
    throw falliti[0]!.reason;
  return { riusciti: ids.length - falliti.length, falliti: falliti.length };
};

/** Stesse modifiche su più articoli: il PATCH lascia invariati i campi assenti. */
export const usePatchArticoli = () =>
  useApiMutation(
    (v: { ids: number[]; body: ArticoloDto }) =>
      perOgniId(v.ids, (id) => articoliService.patch(id, v.body)),
    "Errore nell'aggiornamento degli articoli",
    articoliAndOrdini,
  );

export const useDeleteArticoli = () =>
  useApiMutation(
    (ids: number[]) => perOgniId(ids, (id) => articoliService.remove(id)),
    "Errore nella cancellazione degli articoli",
    articoliAndOrdini,
  );

export const useChangeStatoArticoli = () =>
  useApiMutation(
    articoliService.changeState,
    "Errore nel cambio di stato degli articoli",
    [keys.articoli.all, keys.ordini.all],
  );

export const useGenerateConformita = () =>
  useApiMutation(
    articoliService.conformita,
    "Errore nella generazione della conformità",
    [keys.articoli.all, keys.documenti.all],
  );
