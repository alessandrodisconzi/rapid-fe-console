import { computed, toValue } from "vue";
import {
  keepPreviousData,
  queryOptions,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/vue-query";
import type {
  CartellinoArticoliDto,
  CartellinoDto,
  CartellinoFilter,
  TipoCartellino,
} from "@/services/api-schema";
import type { PageParams } from "@/services/_shared/paging";
import { cartelliniService } from "@/services/_generated/cartellini.service";
import { keys } from "./keys";
import { hasValue, useApiMutation, type Reactive } from "./_shared";

// ── Letture ─────────────────────────────────────────────────────────────

export const cartelliniStartedQueryOptions = () =>
  queryOptions({
    queryKey: keys.cartellini.scope("started"),
    queryFn: ({ signal }) => cartelliniService.findAll(signal),
  });

export const useCartelliniStarted = () => {
  const auth = useAuthenticationStore();
  const query = useQuery({
    ...cartelliniStartedQueryOptions(),
    enabled: () => !!auth.token,
  });

  const countStarted = computed(() => query.data.value?.length ?? 0);

  const isRunning = computed(() => countStarted.value > 0);

  return {
    ...query,
    countStarted,
    isRunning,
  };
};

export const useCartellini = (
  filter: Reactive<CartellinoFilter>,
  page: Reactive<PageParams> = {},
) =>
  useQuery({
    queryKey: computed(() =>
      keys.cartellini.scope("list", {
        filter: toValue(filter),
        page: toValue(page),
      }),
    ),
    queryFn: ({ signal }) =>
      cartelliniService.search(toValue(filter), toValue(page), signal),
    placeholderData: keepPreviousData,
  });

export const useCartelliniSearchInfinite = (
  filter: Reactive<CartellinoFilter>,
  sort: Reactive<string[]> = [],
  size: Reactive<number> = 25,
) =>
  useInfiniteQuery({
    queryKey: computed(() =>
      keys.cartellini.scope("list-infinite", {
        filter: toValue(filter),
        sort: toValue(sort),
        size: toValue(size),
      }),
    ),
    queryFn: ({ pageParam, signal }) =>
      cartelliniService.search(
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

export const useCartelliniByUser = (
  userId: Reactive<number | undefined>,
  dateFrom: Reactive<string | undefined>,
  dateTo: Reactive<string | undefined>,
) =>
  useQuery({
    queryKey: computed(() =>
      keys.cartellini.scope("by-user", {
        userId: toValue(userId),
        dateFrom: toValue(dateFrom),
        dateTo: toValue(dateTo),
      }),
    ),
    queryFn: ({ signal }) =>
      cartelliniService.findByUser(
        toValue(userId) as number,
        toValue(dateFrom) as string,
        toValue(dateTo) as string,
        signal,
      ),
    enabled: hasValue(userId),
  });

export const useCartelliniByArticolo = (
  idArticolo: Reactive<number | undefined>,
) =>
  useQuery({
    queryKey: computed(() =>
      keys.cartellini.scope("by-articolo", toValue(idArticolo)),
    ),
    queryFn: ({ signal }) =>
      cartelliniService.findByArticolo(toValue(idArticolo) as number, signal),
    enabled: hasValue(idArticolo),
  });

export const useCartelliniUsersByArticolo = (
  idArticolo: Reactive<number | undefined>,
) =>
  useQuery({
    queryKey: computed(() =>
      keys.cartellini.scope("users-by-articolo", toValue(idArticolo)),
    ),
    queryFn: ({ signal }) =>
      cartelliniService.findByArticoloUsers(
        toValue(idArticolo) as number,
        signal,
      ),
    enabled: hasValue(idArticolo),
  });

// ── Scritture ───────────────────────────────────────────────────────────
// Avvio/stop dei cartellini cambia stato e flag `inProgress` degli articoli.
const cartelliniAndArticoli = [keys.cartellini.all, keys.articoli.all] as const;

export const useStartCartellini = () =>
  useApiMutation(
    (v: { tipo: TipoCartellino; articoli: number[] }) =>
      cartelliniService.update(v.tipo, v.articoli),
    "Errore nell'avvio dei cartellini",
    cartelliniAndArticoli,
  );

export const useStopCartellini = () =>
  useApiMutation(
    cartelliniService.patch,
    "Errore nell'arresto dei cartellini",
    cartelliniAndArticoli,
  );

export const useCreateCartellini = () =>
  useApiMutation(
    (body: CartellinoArticoliDto) => cartelliniService.create(body),
    "Errore nella creazione dei cartellini",
    cartelliniAndArticoli,
  );

export const usePatchCartellino = () =>
  useApiMutation(
    (v: { id: number; body: CartellinoDto }) =>
      cartelliniService.patchById(v.id, v.body),
    "Errore nell'aggiornamento del cartellino",
    cartelliniAndArticoli,
  );

export const useDeleteCartellino = () =>
  useApiMutation(
    cartelliniService.remove,
    "Errore nella cancellazione del cartellino",
    cartelliniAndArticoli,
  );
