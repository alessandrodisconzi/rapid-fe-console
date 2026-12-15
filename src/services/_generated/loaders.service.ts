// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import { apiClient } from "@/services/_shared/client";
import { multipart } from "@/services/_shared/multipart";
import { unwrapVoid } from "@/services/_shared/unwrap";

export const loadersService = {
  /** Import files */
  import: (files: Blob[]) =>
    unwrapVoid(
      apiClient.POST("/api/v1/loaders/import", { body: { files }, bodySerializer: multipart }),
    ),

  /** Import lotti */
  importLotti: (files: Blob[]) =>
    unwrapVoid(
      apiClient.POST("/api/v1/loaders/import-lotti", {
        body: { files },
        bodySerializer: multipart,
      }),
    ),
};
