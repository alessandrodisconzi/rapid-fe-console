// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { PageParams } from "@/services/_shared/paging";
import type { BodyOf, QueryOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap, unwrapVoid } from "@/services/_shared/unwrap";

export const articoliNonConformitaService = {
  /** Get NC by Articolo */
  findAll: (idArticolo: number, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/articoli-non-conformita", {
        params: { query: { idArticolo } },
        signal,
      }),
    ),

  /** List NC */
  search: (
    filter: BodyOf<"/api/v1/articoli-non-conformita", "post">,
    page: PageParams = {},
    signal?: AbortSignal,
  ) =>
    unwrap(
      apiClient.POST("/api/v1/articoli-non-conformita", {
        params: { query: page },
        body: filter,
        signal,
      }),
    ),

  /** Get NC by ID */
  findById: (id: number, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/articoli-non-conformita/{id}", { params: { path: { id } }, signal }),
    ),

  /** Update NC */
  update: (id: number, body: BodyOf<"/api/v1/articoli-non-conformita/{id}", "put">) =>
    unwrap(
      apiClient.PUT("/api/v1/articoli-non-conformita/{id}", { params: { path: { id } }, body }),
    ),

  /** Delete NC */
  remove: (id: number) =>
    unwrapVoid(
      apiClient.DELETE("/api/v1/articoli-non-conformita/{id}", { params: { path: { id } } }),
    ),

  /** Notify NC */
  notify: (id: number) =>
    unwrapVoid(
      apiClient.POST("/api/v1/articoli-non-conformita/{id}/notify", { params: { path: { id } } }),
    ),

  /** Create NC */
  create: (body: BodyOf<"/api/v1/articoli-non-conformita/create", "post">) =>
    unwrap(apiClient.POST("/api/v1/articoli-non-conformita/create", { body })),

  /** Statistiche NC per causale */
  findStatsCausali: (query: QueryOf<"statisticsByCausale"> = {}, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/articoli-non-conformita/stats/causali", { params: { query }, signal }),
    ),

  /** Pareto NC per causale */
  findStatsPareto: (query: QueryOf<"pareto"> = {}, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/articoli-non-conformita/stats/pareto", { params: { query }, signal }),
    ),
};
