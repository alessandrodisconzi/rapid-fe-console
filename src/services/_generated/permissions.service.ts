// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { BodyOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap, unwrapVoid } from "@/services/_shared/unwrap";

export const permissionsService = {
  /** List Permissions */
  findAll: (signal?: AbortSignal) => unwrap(apiClient.GET("/api/v1/permissions", { signal })),

  /** Get Permission by ID */
  findById: (id: number, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/permissions/{id}", { params: { path: { id } }, signal })),

  /** Update Permission */
  update: (id: number, body: BodyOf<"/api/v1/permissions/{id}", "put">) =>
    unwrap(apiClient.PUT("/api/v1/permissions/{id}", { params: { path: { id } }, body })),

  /** Delete Permission */
  remove: (id: number) =>
    unwrapVoid(apiClient.DELETE("/api/v1/permissions/{id}", { params: { path: { id } } })),

  /** Create Permission */
  create: (body: BodyOf<"/api/v1/permissions/create", "post">) =>
    unwrap(apiClient.POST("/api/v1/permissions/create", { body })),
};
