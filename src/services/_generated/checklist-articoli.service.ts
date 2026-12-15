// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { BodyOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap, unwrapVoid } from "@/services/_shared/unwrap";

export const checklistArticoliService = {
  /** Create checklist articolo */
  create: (body: BodyOf<"/api/v1/checklist-articoli", "post">) =>
    unwrap(apiClient.POST("/api/v1/checklist-articoli", { body })),

  /** Update checklist articolo */
  update: (id: number, body: BodyOf<"/api/v1/checklist-articoli/{id}", "put">) =>
    unwrap(apiClient.PUT("/api/v1/checklist-articoli/{id}", { params: { path: { id } }, body })),

  /** Delete checklist articolo */
  remove: (id: number) =>
    unwrapVoid(apiClient.DELETE("/api/v1/checklist-articoli/{id}", { params: { path: { id } } })),

  /** Get checklist articolo */
  findByIdArticolo: (idArticolo: number, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/checklist-articoli/{idArticolo}", {
        params: { path: { idArticolo } },
        signal,
      }),
    ),

  /** Print checklist */
  findPdf: (idArticolo: number, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/checklist-articoli/{idArticolo}/pdf", {
        params: { path: { idArticolo } },
        parseAs: "blob",
        signal,
      }),
    ),
};
