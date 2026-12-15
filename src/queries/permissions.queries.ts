import { computed, toValue } from "vue";
import { useQuery } from "@tanstack/vue-query";
import type { PermissionDto } from "@/services/api-schema";
import { permissionsService } from "@/services/_generated/permissions.service";
import { keys } from "./keys";
import { hasValue, useApiMutation, type Reactive } from "./_shared";

export const usePermessi = () =>
  useQuery({
    queryKey: keys.permissions.scope("list"),
    queryFn: ({ signal }) => permissionsService.findAll(signal),
  });

export const usePermessii = (id: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.permissions.scope("detail", toValue(id))),
    queryFn: ({ signal }) =>
      permissionsService.findById(toValue(id) as number, signal),
    enabled: hasValue(id),
  });

const invalidate = [
  keys.permissions.all,
  keys.roles.all,
  keys.users.all,
] as const;

export const useCreateusePermessi = () =>
  useApiMutation(
    permissionsService.create,
    "Errore nella creazione del permesso",
    [keys.permissions.all],
  );

export const useUpdateusePermessi = () =>
  useApiMutation(
    (v: { id: number; body: PermissionDto }) =>
      permissionsService.update(v.id, v.body),
    "Errore nell'aggiornamento del permesso",
    invalidate,
  );

export const useDeleteusePermessi = () =>
  useApiMutation(
    permissionsService.remove,
    "Errore nella cancellazione del permesso",
    invalidate,
  );
