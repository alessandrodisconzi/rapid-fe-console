import { computed, toValue } from "vue";
import { queryOptions, useQuery } from "@tanstack/vue-query";
import type {
  ResetPasswordDto,
  UserDto,
  UserPatchDto,
} from "@/services/api-schema";
import { usersService } from "@/services/_generated/users.service";
import { keys } from "./keys";
import { hasValue, useApiMutation, type Reactive } from "./_shared";

// ── Letture ─────────────────────────────────────────────────────────────
export const useUsers = () =>
  useQuery({
    queryKey: keys.users.scope("list"),
    queryFn: ({ signal }) => usersService.findAll(signal),
  });

export const useUser = (id: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.users.scope("detail", toValue(id))),
    queryFn: ({ signal }) =>
      usersService.findById(toValue(id) as number, signal),
    enabled: hasValue(id),
  });

export const currentUserQueryOptions = () =>
  queryOptions({
    queryKey: keys.users.scope("me"),
    queryFn: ({ signal }) => usersService.findMe(signal),
    staleTime: "static",
  });

export const useCurrentUser = () => {
  const query = useQuery({
    ...currentUserQueryOptions(),
    enabled: () => !!useAuthenticationStore().token,
  });

  const isCliente = computed(() => query.data.value?.cliente ?? false);
  const isAdmin = computed(() => query.data.value?.role?.name === "ROLE_ADMIN");

  return {
    ...query,
    isCliente,
    isAdmin,
  };
};

export const useUserByUsername = (search: Reactive<string>) =>
  useQuery({
    queryKey: computed(() => keys.users.scope("username", toValue(search))),
    queryFn: ({ signal }) =>
      usersService.findUsername(toValue(search), signal),
    enabled: () => toValue(search).length > 0,
  });

export const useMinimalUsers = (
  query: Reactive<{ enabled?: boolean; clienti?: boolean }> = {},
) =>
  useQuery({
    queryKey: computed(() => keys.users.scope("minimal", toValue(query))),
    queryFn: ({ signal }) => usersService.findMinimal(toValue(query).enabled, toValue(query).clienti, signal),
  });

export const useAssignableUsers = (idCliente: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() =>
      keys.users.scope("assignables", toValue(idCliente)),
    ),
    queryFn: ({ signal }) =>
      usersService.findAssignables(toValue(idCliente) as number, signal),
    enabled: hasValue(idCliente),
  });

export const useActiveUsers = () =>
  useQuery({
    queryKey: keys.users.scope("active"),
    queryFn: ({ signal }) => usersService.findActive(signal),
  });

export const useUserPermissions = (id: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.users.scope("permissions", toValue(id))),
    queryFn: ({ signal }) =>
      usersService.findPermissions(toValue(id) as number, signal),
    enabled: hasValue(id),
  });

// ── Scritture ───────────────────────────────────────────────────────────
const invalidate = [keys.users.all] as const;

export const useUpdateUser = () =>
  useApiMutation(
    (v: { id: number; body: UserDto }) => usersService.update(v.id, v.body),
    "Errore nell'aggiornamento dell'utente",
    invalidate,
  );

/** Aggiornamento parziale: i campi assenti nel body restano invariati. */
export const usePatchUser = () =>
  useApiMutation(
    (v: { id: number; body: UserPatchDto }) => usersService.patch(v.id, v.body),
    "Errore nell'aggiornamento dell'utente",
    invalidate,
  );

export const useDeleteUser = () =>
  useApiMutation(
    usersService.remove,
    "Errore nella cancellazione dell'utente",
    [keys.users.all, keys.clienti.all],
  );

export const useAddUserPermission = () =>
  useApiMutation(
    (v: { id: number; permissionId: number }) =>
      usersService.permissions(v.id, v.permissionId),
    "Errore nell'assegnazione del permesso",
    invalidate,
  );

export const useRemoveUserPermission = () =>
  useApiMutation(
    (v: { id: number; permissionId: number }) =>
      usersService.removePermissions(v.id, v.permissionId),
    "Errore nella rimozione del permesso",
    invalidate,
  );

export const useAssignClienti = () =>
  useApiMutation(
    (v: { id: number; clienti: number[] }) =>
      usersService.clienti(v.id, v.clienti),
    "Errore nell'assegnazione dei clienti",
    [keys.users.all, keys.clienti.all],
  );

export const useUnlockUser = () =>
  useApiMutation(
    usersService.unlock,
    "Errore nello sblocco dell'utente",
    invalidate,
  );

export const useResetUserPassword = () =>
  useApiMutation(
    (v: { id: number; body: ResetPasswordDto }) =>
      usersService.resetPassword(v.id, v.body),
    "Errore nel reset della password",
    invalidate,
  );
