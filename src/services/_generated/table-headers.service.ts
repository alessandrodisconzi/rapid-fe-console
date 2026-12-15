// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { BodyOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap } from "@/services/_shared/unwrap";

export const tableHeadersService = {
  /** List Table Header */
  findAll: (signal?: AbortSignal) => unwrap(apiClient.GET("/api/v1/table-headers", { signal })),

  /** Save a custom displayed header */
  create: (body: BodyOf<"/api/v1/table-headers", "post">) =>
    unwrap(apiClient.POST("/api/v1/table-headers", { body })),

  /** List Entities with Fields */
  findEntities: (signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/table-headers/entities", { signal })),
};
