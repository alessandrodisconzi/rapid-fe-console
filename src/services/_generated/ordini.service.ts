// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { PageParams } from "@/services/_shared/paging";
import type { BodyOf, QueryOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap, unwrapVoid } from "@/services/_shared/unwrap";

export const ordiniService = {
  /** List Ordini */
  findAll: (signal?: AbortSignal) => unwrap(apiClient.GET("/api/v1/ordini", { signal })),

  /** List Ordini */
  search: (filter: BodyOf<"/api/v1/ordini", "post">, page: PageParams = {}, signal?: AbortSignal) =>
    unwrap(apiClient.POST("/api/v1/ordini", { params: { query: page }, body: filter, signal })),

  /** Get Ordini by ID */
  findById: (id: number, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/ordini/{id}", { params: { path: { id } }, signal })),

  /** Update Ordine */
  update: (id: number, body: BodyOf<"/api/v1/ordini/{id}", "put">) =>
    unwrap(apiClient.PUT("/api/v1/ordini/{id}", { params: { path: { id } }, body })),

  /** Delete Ordine */
  remove: (id: number) =>
    unwrapVoid(apiClient.DELETE("/api/v1/ordini/{id}", { params: { path: { id } } })),

  /** Create new Ordine */
  create: (body: BodyOf<"/api/v1/ordini/create", "post">) =>
    unwrap(apiClient.POST("/api/v1/ordini/create", { body })),

  /** List Ordini */
  findFilter: (query: QueryOf<"findBy"> = {}, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/ordini/filter", { params: { query }, signal })),
};
