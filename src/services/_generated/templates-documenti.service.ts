// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { TemplateCategoria } from "@/services/api-schema";
import type { BodyOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap, unwrapVoid } from "@/services/_shared/unwrap";

export const templatesDocumentiService = {
  /** List templates documenti */
  findAll: (categoria?: TemplateCategoria, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/templates-documenti", { params: { query: { categoria } }, signal }),
    ),

  /** Create template documento */
  create: (body: BodyOf<"/api/v1/templates-documenti", "post">) =>
    unwrap(apiClient.POST("/api/v1/templates-documenti", { body })),

  /** Delete template documento */
  remove: (id: number) =>
    unwrapVoid(apiClient.DELETE("/api/v1/templates-documenti/{id}", { params: { path: { id } } })),
};
