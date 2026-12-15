// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { DocumentEntity } from "@/services/api-schema";
import type { PageParams } from "@/services/_shared/paging";
import type { BodyOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { multipart } from "@/services/_shared/multipart";
import { unwrap, unwrapVoid } from "@/services/_shared/unwrap";

export const documentiService = {
  /** List Documenti */
  findAll: (
    filter: BodyOf<"/api/v1/documenti", "post">,
    page: PageParams = {},
    signal?: AbortSignal,
  ) =>
    unwrap(apiClient.POST("/api/v1/documenti", { params: { query: page }, body: filter, signal })),

  /** List Documenti by Entity and Type */
  findByEntityEntityId: (
    entity: DocumentEntity,
    entityId: number,
    idTipoDocumento?: number,
    signal?: AbortSignal,
  ) =>
    unwrap(
      apiClient.GET("/api/v1/documenti/{entity}/{entityId}", {
        params: { path: { entity, entityId }, query: { idTipoDocumento } },
        signal,
      }),
    ),

  /** Get Documento by ID */
  findById: (id: number, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/documenti/{id}", { params: { path: { id } }, signal })),

  /** Delete Documento */
  remove: (id: number) =>
    unwrapVoid(apiClient.DELETE("/api/v1/documenti/{id}", { params: { path: { id } } })),

  /** Get Documento */
  findDownload: (id: number, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/documenti/{id}/download", {
        params: { path: { id } },
        parseAs: "blob",
        signal,
      }),
    ),

  /** Preview document by ID */
  findPreview: (id: number, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/documenti/{id}/preview", {
        params: { path: { id } },
        parseAs: "blob",
        signal,
      }),
    ),

  /** Get thumbnail by ID */
  findThumbnail: (id: number, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/documenti/{id}/thumbnail", {
        params: { path: { id } },
        parseAs: "blob",
        signal,
      }),
    ),

  /** List Documenti Note Operative by Articolo */
  findNoteOperativeByArticolo: (id: number, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/documenti/NOTE-OPERATIVE/articolo/{id}", {
        params: { path: { id } },
        signal,
      }),
    ),

  /** Test generate PDF */
  pdf: (body: BodyOf<"/api/v1/documenti/pdf", "post">) =>
    unwrap(apiClient.POST("/api/v1/documenti/pdf", { body, parseAs: "blob" })),

  /** Upload Documenti */
  uploadMultiple: (
    entity: DocumentEntity,
    entityId: number,
    idTipoDocumento: number,
    files: Blob[],
  ) =>
    unwrapVoid(
      apiClient.POST("/api/v1/documenti/upload-multiple/{entity}", {
        params: { path: { entity }, query: { entityId, idTipoDocumento } },
        body: { files },
        bodySerializer: multipart,
      }),
    ),

  /** Upload Documento */
  upload: (entity: DocumentEntity, entityId: number, idTipoDocumento: number, file: Blob) =>
    unwrapVoid(
      apiClient.POST("/api/v1/documenti/upload/{entity}", {
        params: { path: { entity }, query: { entityId, idTipoDocumento } },
        body: { file },
        bodySerializer: multipart,
      }),
    ),
};
