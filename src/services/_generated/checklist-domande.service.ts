// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { BodyOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap } from "@/services/_shared/unwrap";

export const checklistDomandeService = {
  /** List checklist domande by cliente */
  findByCliente: (id: number, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/checklist-domande/cliente/{id}", { params: { path: { id } }, signal }),
    ),

  /** Create checklist domande */
  templatePost: (body: BodyOf<"/api/v1/checklist-domande/template", "post">) =>
    unwrap(apiClient.POST("/api/v1/checklist-domande/template", { body })),

  /** List checklist domande by template */
  findByTemplate: (id: number, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/checklist-domande/template/{id}", {
        params: { path: { id } },
        signal,
      }),
    ),

  /** Update checklist domande */
  template: (id: number, body: BodyOf<"/api/v1/checklist-domande/template/{id}", "put">) =>
    unwrap(
      apiClient.PUT("/api/v1/checklist-domande/template/{id}", { params: { path: { id } }, body }),
    ),
};
