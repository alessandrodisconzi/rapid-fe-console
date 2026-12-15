import { MutationCache, QueryCache, QueryClient } from "@tanstack/vue-query";
import { ApiError } from "@/services/_shared/unwrap";
import { sendApiError } from "@/utility";

const notify = (error: unknown, fallback: string, meta?: Record<string, unknown>) =>
  sendApiError(
    (error instanceof ApiError ? error.body : error) as Parameters<typeof sendApiError>[0],
    (meta?.errorMessage as string | undefined) ?? fallback,
  );

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => notify(error, "Errore nel caricamento dei dati", query.meta),
  }),
  mutationCache: new MutationCache({
    onError: (error, _vars, _ctx, mutation) =>
      notify(error, "Errore durante l'operazione", mutation.meta),
  }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // niente retry sugli errori 4xx
      retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < 2,
    },
  },
});

// main.ts → app.use(VueQueryPlugin, { queryClient })
