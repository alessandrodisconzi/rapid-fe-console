// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { TipoNota } from "@/services/api-schema";
import type { BodyOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap, unwrapVoid } from "@/services/_shared/unwrap";

export const noteService = {
  /** Update Nota */
  update: (idNota: number, body: BodyOf<"/api/v1/note/{idNota}", "put">) =>
    unwrap(apiClient.PUT("/api/v1/note/{idNota}", { params: { path: { idNota } }, body })),

  /** Delete Nota */
  remove: (idNota: number) =>
    unwrapVoid(apiClient.DELETE("/api/v1/note/{idNota}", { params: { path: { idNota } } })),

  /** List Note by Tipo */
  findByTipoId: (tipo: TipoNota, id: number, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/note/{tipo}/{id}", { params: { path: { tipo, id } }, signal })),

  /** Create Nota */
  create: (tipo: TipoNota, id: number, body: BodyOf<"/api/v1/note/{tipo}/{id}", "post">) =>
    unwrap(apiClient.POST("/api/v1/note/{tipo}/{id}", { params: { path: { tipo, id } }, body })),
};
