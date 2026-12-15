// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { TemplateCategoria } from "@/services/api-schema";
import type { BodyOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap, unwrapVoid } from "@/services/_shared/unwrap";

export const templatesService = {
  /** List templates */
  findAll: (categoria?: TemplateCategoria, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/templates", { params: { query: { categoria } }, signal })),

  /** Create template */
  create: (body: BodyOf<"/api/v1/templates", "post">) =>
    unwrap(apiClient.POST("/api/v1/templates", { body })),

  /** Get template */
  findById: (id: number, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/templates/{id}", { params: { path: { id } }, signal })),

  /** Update template */
  update: (id: number, body: BodyOf<"/api/v1/templates/{id}", "put">) =>
    unwrap(apiClient.PUT("/api/v1/templates/{id}", { params: { path: { id } }, body })),

  /** Partial update template */
  patch: (id: number, body: BodyOf<"/api/v1/templates/{id}", "patch">) =>
    unwrap(apiClient.PATCH("/api/v1/templates/{id}", { params: { path: { id } }, body })),

  /** Delete template */
  remove: (id: number) =>
    unwrapVoid(apiClient.DELETE("/api/v1/templates/{id}", { params: { path: { id } } })),

  /** Get template */
  findFind: (codice: string, locale: string, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/templates/find", { params: { query: { codice, locale } }, signal }),
    ),
};
