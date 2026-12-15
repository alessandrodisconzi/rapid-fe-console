// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { BodyOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap, unwrapVoid } from "@/services/_shared/unwrap";

export const pianificazioneService = {
  findCalendario: (giorni?: number, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/pianificazione/calendario", { params: { query: { giorni } }, signal }),
    ),

  findConfigurazione: (signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/pianificazione/configurazione", { signal })),

  configurazione: (body: BodyOf<"/api/v1/pianificazione/configurazione", "put">) =>
    unwrapVoid(apiClient.PUT("/api/v1/pianificazione/configurazione", { body })),

  ordini: (body: BodyOf<"/api/v1/pianificazione/ordini", "post">) =>
    unwrap(apiClient.POST("/api/v1/pianificazione/ordini", { body })),

  findStandard: (signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/pianificazione/standard", { signal })),

  standard: (id: number, ore: number) =>
    unwrapVoid(
      apiClient.PUT("/api/v1/pianificazione/standard/{id}", {
        params: { path: { id }, query: { ore } },
      }),
    ),

  standardInizializza: () => unwrap(apiClient.POST("/api/v1/pianificazione/standard/inizializza")),
};
