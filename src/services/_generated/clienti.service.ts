// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { PageParams } from "@/services/_shared/paging";
import type { BodyOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap, unwrapVoid } from "@/services/_shared/unwrap";

export const clientiService = {
  /** List Clienti */
  findAll: (signal?: AbortSignal) => unwrap(apiClient.GET("/api/v1/clienti", { signal })),

  /** Create a Cliente */
  create: (body: BodyOf<"/api/v1/clienti", "post">) =>
    unwrap(apiClient.POST("/api/v1/clienti", { body })),

  /** Get Cliente by Id */
  findById: (id: number, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/clienti/{id}", { params: { path: { id } }, signal })),

  /** Update Cliente */
  update: (id: number, body: BodyOf<"/api/v1/clienti/{id}", "put">) =>
    unwrap(apiClient.PUT("/api/v1/clienti/{id}", { params: { path: { id } }, body })),

  /** Delete Cliente */
  remove: (id: number) =>
    unwrapVoid(apiClient.DELETE("/api/v1/clienti/{id}", { params: { path: { id } } })),

  /** Assign Users */
  users: (id: number, body: BodyOf<"/api/v1/clienti/{id}/users", "post">) =>
    unwrap(apiClient.POST("/api/v1/clienti/{id}/users", { params: { path: { id } }, body })),

  /** List Assignable Clienti */
  findAssignables: (userId: number, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/clienti/assignables", { params: { query: { userId } }, signal })),

  /** List Clienti by filter */
  findByFilter: (
    filter: BodyOf<"/api/v1/clienti/filter", "post">,
    page: PageParams = {},
    signal?: AbortSignal,
  ) =>
    unwrap(
      apiClient.POST("/api/v1/clienti/filter", { params: { query: page }, body: filter, signal }),
    ),

  /** List Clienti by UserId */
  findByUser: (userId: number, page: PageParams = {}, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/clienti/user/{userId}", {
        params: { path: { userId }, query: page },
        signal,
      }),
    ),
};
