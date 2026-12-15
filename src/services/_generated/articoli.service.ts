// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { TemporalFilter } from "@/services/api-schema";
import type { PageParams } from "@/services/_shared/paging";
import type { BodyOf, QueryOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap, unwrapVoid } from "@/services/_shared/unwrap";

export const articoliService = {
  /** List Articoli */
  findAll: (
    filter: BodyOf<"/api/v1/articoli", "post">,
    page: PageParams = {},
    signal?: AbortSignal,
  ) =>
    unwrap(apiClient.POST("/api/v1/articoli", { params: { query: page }, body: filter, signal })),

  /** Get Articolo by ID */
  findById: (id: number, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/articoli/{id}", { params: { path: { id } }, signal })),

  /** Update Articolo */
  update: (id: number, body: BodyOf<"/api/v1/articoli/{id}", "put">) =>
    unwrap(apiClient.PUT("/api/v1/articoli/{id}", { params: { path: { id } }, body })),

  /** Patch Articolo */
  patch: (id: number, body: BodyOf<"/api/v1/articoli/{id}", "patch">) =>
    unwrap(apiClient.PATCH("/api/v1/articoli/{id}", { params: { path: { id } }, body })),

  /** Delete Articolo */
  remove: (id: number) =>
    unwrapVoid(apiClient.DELETE("/api/v1/articoli/{id}", { params: { path: { id } } })),

  /** Generate documento conformità */
  conformita: (id: number) =>
    unwrapVoid(apiClient.POST("/api/v1/articoli/{id}/conformita", { params: { path: { id } } })),

  /** Cambio Stato articoli */
  changeState: (body: BodyOf<"/api/v1/articoli/change-state", "patch">) =>
    unwrapVoid(apiClient.PATCH("/api/v1/articoli/change-state", { body })),

  /** Counter evasi */
  countEvasi: (temporalFilter: TemporalFilter, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/articoli/counters/evasi", {
        params: { query: { temporalFilter } },
        signal,
      }),
    ),

  /** Counter in lavorazione */
  countInLavorazione: (signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/articoli/counters/in-lavorazione", { signal })),

  /** Counter in scadenza */
  countInScadenza: (temporalFilter: TemporalFilter, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/articoli/counters/in-scadenza", {
        params: { query: { temporalFilter } },
        signal,
      }),
    ),

  /** Counter nuovi inseriti */
  countNuoviInseriti: (temporalFilter: TemporalFilter, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/articoli/counters/nuovi-inseriti", {
        params: { query: { temporalFilter } },
        signal,
      }),
    ),

  /** Counter ultimi lavorati */
  countUltimiLavorati: (temporalFilter: TemporalFilter, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/articoli/counters/ultimi-lavorati", {
        params: { query: { temporalFilter } },
        signal,
      }),
    ),

  /** Create Articolo */
  create: (body: BodyOf<"/api/v1/articoli/create", "post">) =>
    unwrap(apiClient.POST("/api/v1/articoli/create", { body })),

  /** Find da stimare */
  findDaStimare: (page: PageParams = {}, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/articoli/da-stimare", { params: { query: page }, signal })),

  /** Find scaduti */
  findScaduti: (page: PageParams = {}, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/articoli/scaduti", { params: { query: page }, signal })),

  /** Find senza data ordine */
  findSenzaDataOrdine: (page: PageParams = {}, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/articoli/senza-data-ordine", { params: { query: page }, signal }),
    ),

  /** Find senza data richiesta */
  findSenzaDataRichiesta: (page: PageParams = {}, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/articoli/senza-data-richiesta", { params: { query: page }, signal }),
    ),

  /** Produzione per codice articolo */
  findStatsProduzione: (query: QueryOf<"statisticheProduzione"> = {}, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/articoli/stats/produzione", { params: { query }, signal })),

  /** History Articoli */
  findStorico: (
    filter: BodyOf<"/api/v1/articoli/storico", "post">,
    page: PageParams = {},
    signal?: AbortSignal,
  ) =>
    unwrap(
      apiClient.POST("/api/v1/articoli/storico", { params: { query: page }, body: filter, signal }),
    ),

  /** Find ultimi articoli lavorati */
  findUltimiLavorati: (page: PageParams = {}, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/articoli/ultimi-lavorati", { params: { query: page }, signal })),
};
