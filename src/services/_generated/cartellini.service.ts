// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { TipoCartellino } from "@/services/api-schema";
import type { PageParams } from "@/services/_shared/paging";
import type { BodyOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap, unwrapVoid } from "@/services/_shared/unwrap";

export const cartelliniService = {
  /** List Cartellini started by user */
  findAll: (signal?: AbortSignal) => unwrap(apiClient.GET("/api/v1/cartellini", { signal })),

  /** List Cartellini */
  search: (
    filter: BodyOf<"/api/v1/cartellini", "post">,
    page: PageParams = {},
    signal?: AbortSignal,
  ) =>
    unwrap(apiClient.POST("/api/v1/cartellini", { params: { query: page }, body: filter, signal })),

  /** Start Cartellini */
  update: (tipoCartellino: TipoCartellino, body: BodyOf<"/api/v1/cartellini", "put">) =>
    unwrap(apiClient.PUT("/api/v1/cartellini", { params: { query: { tipoCartellino } }, body })),

  /** Stop Cartellini */
  patch: (body: BodyOf<"/api/v1/cartellini", "patch">) =>
    unwrap(apiClient.PATCH("/api/v1/cartellini", { body })),

  /** Patch Cartellino */
  patchById: (id: number, body: BodyOf<"/api/v1/cartellini/{id}", "patch">) =>
    unwrap(apiClient.PATCH("/api/v1/cartellini/{id}", { params: { path: { id } }, body })),

  /** Delete Cartellino */
  remove: (id: number) =>
    unwrapVoid(apiClient.DELETE("/api/v1/cartellini/{id}", { params: { path: { id } } })),

  /** Get Cartellino by Articolo */
  findByArticolo: (id: number, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/cartellini/articolo/{id}", { params: { path: { id } }, signal })),

  /** Get Users by Cartellino */
  findByArticoloUsers: (id: number, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/cartellini/articolo/{id}/users", { params: { path: { id } }, signal }),
    ),

  /** Create Cartellini */
  create: (body: BodyOf<"/api/v1/cartellini/create", "post">) =>
    unwrap(apiClient.POST("/api/v1/cartellini/create", { body })),

  /** Get Cartellino by User */
  findByUser: (id: number, dateFrom: string, dateTo: string, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/cartellini/user/{id}", {
        params: { path: { id }, query: { dateFrom, dateTo } },
        signal,
      }),
    ),
};
