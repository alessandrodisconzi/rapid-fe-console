// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { BodyOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap, unwrapVoid } from "@/services/_shared/unwrap";

export const rolesService = {
  /** List all roles */
  findAll: (signal?: AbortSignal) => unwrap(apiClient.GET("/api/v1/roles", { signal })),

  /** Get Role by ID */
  findById: (id: number, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/roles/{id}", { params: { path: { id } }, signal })),

  /** Update Role */
  update: (id: number, body: BodyOf<"/api/v1/roles/{id}", "put">) =>
    unwrap(apiClient.PUT("/api/v1/roles/{id}", { params: { path: { id } }, body })),

  /** Delete Role */
  remove: (id: number) =>
    unwrapVoid(apiClient.DELETE("/api/v1/roles/{id}", { params: { path: { id } } })),

  /** Get Permission by Role */
  findPermissions: (id: number, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/roles/{id}/permissions", { params: { path: { id } }, signal })),

  /** Add Role Permissions */
  permissions: (id: number, body: BodyOf<"/api/v1/roles/{id}/permissions", "post">) =>
    unwrap(apiClient.POST("/api/v1/roles/{id}/permissions", { params: { path: { id } }, body })),

  /** Add Role Permission */
  permissionsByIdPermissionId: (id: number, permissionId: number) =>
    unwrap(
      apiClient.POST("/api/v1/roles/{id}/permissions/{permissionId}", {
        params: { path: { id, permissionId } },
      }),
    ),

  /** Remove Role Permission */
  removePermissions: (id: number, permissionId: number) =>
    unwrap(
      apiClient.DELETE("/api/v1/roles/{id}/permissions/{permissionId}", {
        params: { path: { id, permissionId } },
      }),
    ),

  /** Create new Role */
  create: (body: BodyOf<"/api/v1/roles/create", "post">) =>
    unwrap(apiClient.POST("/api/v1/roles/create", { body })),
};
