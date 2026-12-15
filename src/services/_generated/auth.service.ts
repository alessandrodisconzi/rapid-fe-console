// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { BodyOf, QueryOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap, unwrapVoid } from "@/services/_shared/unwrap";

export const authService = {
  findByImpersonate: (id: number, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/auth/impersonate/{id}", {
        params: { path: { id } },
        parseAs: "text",
        signal,
      }),
    ),

  /** Login */
  login: (body: BodyOf<"/api/v1/auth/login", "post">) =>
    unwrap(apiClient.POST("/api/v1/auth/login", { body, parseAs: "text" })),

  /** Register a new user */
  register: (body: BodyOf<"/api/v1/auth/register", "post">) =>
    unwrap(apiClient.POST("/api/v1/auth/register", { body })),

  /** Reset password request */
  resetRequest: (email: string, callback: string) =>
    unwrap(
      apiClient.POST("/api/v1/auth/reset-request", { params: { query: { email, callback } } }),
    ),

  /** Reset password validation */
  resetValidation: (body: BodyOf<"/api/v1/auth/reset-validation", "patch">) =>
    unwrap(apiClient.PATCH("/api/v1/auth/reset-validation", { body })),

  findTestEmail: (query: QueryOf<"testEmail">, signal?: AbortSignal) =>
    unwrapVoid(apiClient.GET("/api/v1/auth/test-email", { params: { query }, signal })),
};
