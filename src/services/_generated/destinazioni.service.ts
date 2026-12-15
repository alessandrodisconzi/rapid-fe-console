// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { BodyOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap, unwrapVoid } from "@/services/_shared/unwrap";

export const destinazioniService = {
  /** Get destinazione by ID */
  findById: (id: number, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/destinazioni/{id}", { params: { path: { id } }, signal })),

  /** Update destinazione */
  update: (id: number, body: BodyOf<"/api/v1/destinazioni/{id}", "put">) =>
    unwrap(apiClient.PUT("/api/v1/destinazioni/{id}", { params: { path: { id } }, body })),

  /** Delete destinazione */
  remove: (id: number) =>
    unwrapVoid(apiClient.DELETE("/api/v1/destinazioni/{id}", { params: { path: { id } } })),

  /** Get destinazione by cliente */
  findByCliente: (id: number, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/destinazioni/cliente/{id}", { params: { path: { id } }, signal }),
    ),

  /** Create destinazione */
  cliente: (id: number, body: BodyOf<"/api/v1/destinazioni/cliente/{id}", "post">) =>
    unwrap(apiClient.POST("/api/v1/destinazioni/cliente/{id}", { params: { path: { id } }, body })),
};
