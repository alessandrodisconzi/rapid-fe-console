// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { BodyOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrapVoid } from "@/services/_shared/unwrap";

export const auditService = {
  /** Save frontend error */
  frontendError: (body: BodyOf<"/api/v1/audit/frontend/error", "post">) =>
    unwrapVoid(apiClient.POST("/api/v1/audit/frontend/error", { body })),

  /** Save frontend info */
  frontendInfo: (body: BodyOf<"/api/v1/audit/frontend/info", "post">) =>
    unwrapVoid(apiClient.POST("/api/v1/audit/frontend/info", { body })),
};
