// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { BodyOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap, unwrapVoid } from "@/services/_shared/unwrap";

export const usersService = {
  /** List Users */
  findAll: (signal?: AbortSignal) => unwrap(apiClient.GET("/api/v1/users", { signal })),

  /** Get User by Id */
  findById: (id: number, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/users/{id}", { params: { path: { id } }, signal })),

  /** Update User */
  update: (id: number, body: BodyOf<"/api/v1/users/{id}", "put">) =>
    unwrap(apiClient.PUT("/api/v1/users/{id}", { params: { path: { id } }, body })),

  /** Partially update User */
  patch: (id: number, body: BodyOf<"/api/v1/users/{id}", "patch">) =>
    unwrap(apiClient.PATCH("/api/v1/users/{id}", { params: { path: { id } }, body })),

  /** Delete User */
  remove: (id: number) =>
    unwrapVoid(apiClient.DELETE("/api/v1/users/{id}", { params: { path: { id } } })),

  /** Assign Clienti */
  clienti: (id: number, body: BodyOf<"/api/v1/users/{id}/clienti", "post">) =>
    unwrap(apiClient.POST("/api/v1/users/{id}/clienti", { params: { path: { id } }, body })),

  /** Get Permission by User */
  findPermissions: (id: number, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/users/{id}/permissions", { params: { path: { id } }, signal })),

  /** Add Role Permission */
  permissions: (id: number, permissionId: number) =>
    unwrap(
      apiClient.POST("/api/v1/users/{id}/permissions/{permissionId}", {
        params: { path: { id, permissionId } },
      }),
    ),

  /** Remove Role Permission */
  removePermissions: (id: number, permissionId: number) =>
    unwrap(
      apiClient.DELETE("/api/v1/users/{id}/permissions/{permissionId}", {
        params: { path: { id, permissionId } },
      }),
    ),

  /** Reset Password */
  resetPassword: (id: number, body: BodyOf<"/api/v1/users/{id}/reset-password", "patch">) =>
    unwrap(
      apiClient.PATCH("/api/v1/users/{id}/reset-password", { params: { path: { id } }, body }),
    ),

  /** Unlock User */
  unlock: (id: number) =>
    unwrap(apiClient.PATCH("/api/v1/users/{id}/unlock", { params: { path: { id } } })),

  /** List of active Users */
  findActive: (signal?: AbortSignal) => unwrap(apiClient.GET("/api/v1/users/active", { signal })),

  /** List Assignable Users */
  findAssignables: (idCliente: number, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/users/assignables", { params: { query: { idCliente } }, signal }),
    ),

  /** Get current User */
  findMe: (signal?: AbortSignal) => unwrap(apiClient.GET("/api/v1/users/me", { signal })),

  /** List Users with minimal information */
  findMinimal: (enabled?: boolean, clienti?: boolean, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/users/minimal", { params: { query: { enabled, clienti } }, signal }),
    ),

  /** Get User by username */
  findUsername: (search: string, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/users/username", { params: { query: { search } }, signal })),
};
