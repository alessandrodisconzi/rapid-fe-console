// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { BodyOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap, unwrapVoid } from "@/services/_shared/unwrap";

export const causaliNonConformitaService = {
  findAll: (attiva?: boolean, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/causali-non-conformita", { params: { query: { attiva } }, signal }),
    ),

  update: (id: number, body: BodyOf<"/api/v1/causali-non-conformita/{id}", "put">) =>
    unwrap(
      apiClient.PUT("/api/v1/causali-non-conformita/{id}", { params: { path: { id } }, body }),
    ),

  remove: (id: number) =>
    unwrapVoid(
      apiClient.DELETE("/api/v1/causali-non-conformita/{id}", { params: { path: { id } } }),
    ),

  create: (body: BodyOf<"/api/v1/causali-non-conformita/create", "post">) =>
    unwrap(apiClient.POST("/api/v1/causali-non-conformita/create", { body })),
};
