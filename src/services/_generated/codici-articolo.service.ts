// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { PageParams } from "@/services/_shared/paging";
import type { BodyOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap, unwrapVoid } from "@/services/_shared/unwrap";

export const codiciArticoloService = {
  /** List Codici Articolo */
  findAll: (signal?: AbortSignal) => unwrap(apiClient.GET("/api/v1/codici-articolo", { signal })),

  /** Get Codice Articolo by ID */
  findById: (id: number, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/codici-articolo/{id}", { params: { path: { id } }, signal })),

  /** Update Codice Articolo */
  update: (id: number, body: BodyOf<"/api/v1/codici-articolo/{id}", "put">) =>
    unwrap(apiClient.PUT("/api/v1/codici-articolo/{id}", { params: { path: { id } }, body })),

  /** Delete Codice Articolo */
  remove: (id: number) =>
    unwrapVoid(apiClient.DELETE("/api/v1/codici-articolo/{id}", { params: { path: { id } } })),

  /** Get Codice Articolo by Codice */
  findByCodice: (codice: string, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/codici-articolo/codice/{codice}", {
        params: { path: { codice } },
        signal,
      }),
    ),

  /** Create Codice Articolo */
  create: (body: BodyOf<"/api/v1/codici-articolo/create", "post">) =>
    unwrap(apiClient.POST("/api/v1/codici-articolo/create", { body })),

  /** List Codici Articolo by filter */
  findByFilter: (
    filter: BodyOf<"/api/v1/codici-articolo/filter", "post">,
    page: PageParams = {},
    signal?: AbortSignal,
  ) =>
    unwrap(
      apiClient.POST("/api/v1/codici-articolo/filter", {
        params: { query: page },
        body: filter,
        signal,
      }),
    ),
};
