// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import { apiClient } from "@/services/_shared/client";
import { unwrap } from "@/services/_shared/unwrap";

export const passwordService = {
  /** Generate random password */
  findGenerate: (signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/password/generate", { parseAs: "text", signal })),

  /** List password rules */
  findRules: (signal?: AbortSignal) => unwrap(apiClient.GET("/api/v1/password/rules", { signal })),

  /** Validate password */
  findValidate: (password: string, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/password/validate", { params: { query: { password } }, signal })),
};
