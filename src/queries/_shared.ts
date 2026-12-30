import { useMutation, useQueryClient } from "@tanstack/vue-query";
import { toValue, type MaybeRefOrGetter } from "vue";
import { refDebounced } from "@vueuse/core";

export type Reactive<T> = MaybeRefOrGetter<T>;
export type QueryKeys = ReadonlyArray<readonly unknown[]>;

/** `enabled` per query che dipendono da un parametro (es. id) non ancora disponibile. */
export const hasValue = (value: Reactive<unknown>) => () =>
  toValue(value) != null;

/**
 * Mutation con messaggio d'errore (letto dal MutationCache globale)
 * e invalidazione automatica delle query dopo il successo.
 */
export function useApiMutation<TData, TVars>(
  mutationFn: (vars: TVars) => Promise<TData>,
  errorMessage: string,
  invalidate: QueryKeys | ((vars: TVars, data: TData) => QueryKeys) = [],
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: TVars) => mutationFn(vars),
    meta: { errorMessage },
    onSuccess: (data, vars) => {
      const toInvalidate =
        typeof invalidate === "function" ? invalidate(vars, data) : invalidate;
      return Promise.all(
        toInvalidate.map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      );
    },
  });
}

/**
 * Azioni su più elementi senza endpoint bulk nel backend: una chiamata per id,
 * con un solo errore (globale) se falliscono tutte e il conteggio dei falliti altrimenti.
 */
export const perOgniId = async <T = number>(
  ids: T[],
  fn: (id: T) => Promise<unknown>,
) => {
  const results = await Promise.allSettled(ids.map(fn));
  const falliti = results.filter(
    (r): r is PromiseRejectedResult => r.status === "rejected",
  );
  if (falliti.length > 0 && falliti.length === ids.length)
    throw falliti[0]!.reason;
  return { riusciti: ids.length - falliti.length, falliti: falliti.length };
};

/** Debounce di default per le query legate a un campo di testo. */
export const DEFAULT_DEBOUNCE_MS = 300;

/**
 * Valore con debounce per query legate a un campo di testo: la query (e la sua key)
 * cambia solo quando l'utente smette di digitare, non ad ogni tasto.
 */
export const useDebouncedValue = <T>(
  value: Reactive<T>,
  ms: Reactive<number> = DEFAULT_DEBOUNCE_MS,
) =>
  refDebounced(
    computed(() => toValue(value)),
    ms,
  );
