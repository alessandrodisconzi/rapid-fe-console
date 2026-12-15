// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import { apiClient } from "@/services/_shared/client";
import { unwrap, unwrapVoid } from "@/services/_shared/unwrap";

export const checklistTemplatesService = {
  /** List checklist templates */
  findAll: (signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/checklist-templates", { signal })),

  /** Create checklist template */
  create: (idCliente: number) =>
    unwrap(apiClient.POST("/api/v1/checklist-templates", { params: { query: { idCliente } } })),

  /** Delete checklist template */
  remove: (id: number) =>
    unwrapVoid(apiClient.DELETE("/api/v1/checklist-templates/{id}", { params: { path: { id } } })),
};
