import { computed, toValue } from "vue";
import { useQuery } from "@tanstack/vue-query";
import type { RoleDto } from "@/services/api-schema";
import { rolesService } from "@/services/_generated/roles.service";
import { keys } from "./keys";
import { hasValue, useApiMutation, type Reactive } from "./_shared";

export const useRoles = () =>
  useQuery({
    queryKey: keys.roles.scope("list"),
    queryFn: ({ signal }) => rolesService.findAll(signal),
  });

export const useRole = (id: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.roles.scope("detail", toValue(id))),
    queryFn: ({ signal }) => rolesService.findById(toValue(id) as number, signal),
    enabled: hasValue(id),
  });

export const useRolePermissions = (id: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.roles.scope("permissions", toValue(id))),
    queryFn: ({ signal }) => rolesService.findPermissions(toValue(id) as number, signal),
    enabled: hasValue(id),
  });

// I permessi di un ruolo si riflettono sugli utenti → invalidiamo anche `users`.
const roleAndUsers = [keys.roles.all, keys.users.all] as const;

export const useCreateRole = () =>
  useApiMutation(rolesService.create, "Errore nella creazione del ruolo", [keys.roles.all]);

export const useUpdateRole = () =>
  useApiMutation(
    (v: { id: number; body: RoleDto }) => rolesService.update(v.id, v.body),
    "Errore nell'aggiornamento del ruolo",
    roleAndUsers,
  );

export const useDeleteRole = () =>
  useApiMutation(rolesService.remove, "Errore nella cancellazione del ruolo", roleAndUsers);

export const useSetRolePermissions = () =>
  useApiMutation(
    (v: { id: number; permissions: string[] }) => rolesService.permissions(v.id, v.permissions),
    "Errore nell'aggiornamento dei permessi del ruolo",
    roleAndUsers,
  );

export const useAddRolePermission = () =>
  useApiMutation(
    (v: { id: number; permissionId: number }) => rolesService.permissionsByIdPermissionId(v.id, v.permissionId),
    "Errore nell'assegnazione del permesso",
    roleAndUsers,
  );

export const useRemoveRolePermission = () =>
  useApiMutation(
    (v: { id: number; permissionId: number }) => rolesService.removePermissions(v.id, v.permissionId),
    "Errore nella rimozione del permesso",
    roleAndUsers,
  );
