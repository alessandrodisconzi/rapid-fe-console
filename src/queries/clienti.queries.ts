import { computed, toValue } from "vue";
import { keepPreviousData, useQuery } from "@tanstack/vue-query";
import type { ClienteDto } from "@/services/api-schema";
import type { PageParams } from "@/services/_shared/paging";
import { clientiService } from "@/services/_generated/clienti.service";
import { keys } from "./keys";
import { hasValue, useApiMutation, type Reactive } from "./_shared";

export const useClienti = () =>
  useQuery({
    queryKey: keys.clienti.scope("list"),
    queryFn: ({ signal }) => clientiService.findAll(signal),
  });

export const useCliente = (id: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.clienti.scope("detail", toValue(id))),
    queryFn: ({ signal }) => clientiService.findById(toValue(id) as number, signal),
    enabled: hasValue(id),
  });

export const useClientiByFilter = (
  filter: Reactive<ClienteDto>,
  page: Reactive<PageParams> = {},
) =>
  useQuery({
    queryKey: computed(() =>
      keys.clienti.scope("filter", { filter: toValue(filter), page: toValue(page) }),
    ),
    queryFn: ({ signal }) => clientiService.findByFilter(toValue(filter), toValue(page), signal),
    placeholderData: keepPreviousData,
  });

export const useClientiByUser = (
  userId: Reactive<number | undefined>,
  page: Reactive<PageParams> = {},
) =>
  useQuery({
    queryKey: computed(() =>
      keys.clienti.scope("by-user", { userId: toValue(userId), page: toValue(page) }),
    ),
    queryFn: ({ signal }) =>
      clientiService.findByUser(toValue(userId) as number, toValue(page), signal),
    enabled: hasValue(userId),
    placeholderData: keepPreviousData,
  });

export const useAssignableClienti = (userId: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.clienti.scope("assignables", toValue(userId))),
    queryFn: ({ signal }) => clientiService.findAssignables(toValue(userId) as number, signal),
    enabled: hasValue(userId),
  });

// ── Scritture ───────────────────────────────────────────────────────────
export const useCreateCliente = () =>
  useApiMutation(
    // Lo schema richiede `id` anche in creazione, ma lo assegna il backend
    (body: Omit<ClienteDto, "id">) => clientiService.create(body as ClienteDto),
    "Errore nella creazione del cliente",
    [keys.clienti.all],
  );

export const useUpdateCliente = () =>
  useApiMutation(
    (v: { id: number; body: ClienteDto }) => clientiService.update(v.id, v.body),
    "Errore nell'aggiornamento del cliente",
    [keys.clienti.all],
  );

export const useDeleteCliente = () =>
  useApiMutation(clientiService.remove, "Errore nella cancellazione del cliente", [
    keys.clienti.all,
    keys.users.all,
  ]);

export const useAssignUsers = () =>
  useApiMutation(
    (v: { id: number; users: number[] }) => clientiService.users(v.id, v.users),
    "Errore nell'assegnazione degli utenti",
    [keys.clienti.all, keys.users.all],
  );
