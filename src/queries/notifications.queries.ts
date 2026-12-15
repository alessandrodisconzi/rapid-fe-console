import { computed, toValue } from "vue";
import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/vue-query";
import type { QueryOf } from "@/services/_shared/types";
import { notificationsService } from "@/services/_generated/notifications.service";
import { keys } from "./keys";

export const useNotifications = (
  query: Reactive<QueryOf<"findByDestinatario">> = {},
) =>
  useQuery({
    queryKey: computed(() => keys.notifications.scope("list", toValue(query))),
    queryFn: ({ signal }) =>
      notificationsService.findAll(toValue(query), signal),
    placeholderData: keepPreviousData,
  });

/** Lista a scorrimento infinito (pagina /notifiche). */
export const useNotificationsInfinite = (
  query: Reactive<Omit<QueryOf<"findByDestinatario">, "page">> = {},
) =>
  useInfiniteQuery({
    queryKey: computed(() =>
      keys.notifications.scope("list-infinite", toValue(query)),
    ),
    queryFn: ({ pageParam, signal }) =>
      notificationsService.findAll(
        { ...toValue(query), page: pageParam },
        signal,
      ),
    initialPageParam: 0,
    getNextPageParam: (last) => {
      const next = (last.page?.number ?? 0) + 1;
      return next < (last.page?.totalPages ?? 0) ? next : undefined;
    },
    meta: { errorMessage: "Errore nel caricamento delle notifiche" },
  });

/** Badge delle notifiche non lette: polling ogni minuto (modifica/rimuovi `refetchInterval` a piacere). */
export const useUnreadNotificationsCount = () =>
  useQuery({
    queryKey: keys.notifications.scope("unread-count"),
    queryFn: ({ signal }) => notificationsService.findUnreadCount(signal),
    refetchInterval: 60_000,
  });

const invalidate = [keys.notifications.all] as const;

export const useMarkNotificationAsRead = () =>
  useApiMutation(
    notificationsService.read,
    "Errore nell'aggiornamento della notifica",
    invalidate,
  );

export const useMarkAllNotificationsAsRead = () =>
  useApiMutation(
    (_: void) => notificationsService.readAll(),
    "Errore nell'aggiornamento delle notifiche",
    invalidate,
  );

// Invio (uso amministrativo / interno)
export const useSendNotificationText = () =>
  useApiMutation(
    notificationsService.text,
    "Errore nell'invio della notifica",
    invalidate,
  );

export const useSendNotificationMessage = () =>
  useApiMutation(
    notificationsService.message,
    "Errore nell'invio del messaggio",
    invalidate,
  );

export const useSendNotificationAction = () =>
  useApiMutation(
    notificationsService.action,
    "Errore nell'invio della notifica",
    invalidate,
  );

export const useSendNotificationActionUpdate = () =>
  useApiMutation(
    (query: QueryOf<"sendActionUpdate">) =>
      notificationsService.actionUpdate(query.username, query.subType),
    "Errore nell'invio dell'aggiornamento",
    invalidate,
  );
