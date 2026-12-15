// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import { apiClient } from "@/services/_shared/client";
import { unwrap } from "@/services/_shared/unwrap";

export const infoService = {
  /** List General information */
  findAll: (signal?: AbortSignal) => unwrap(apiClient.GET("/api/v1/info", { signal })),

  /** Get PostgreSQL version and database size */
  findDatabase: (signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/info/database", { signal })),

  /** Get disk health and available space */
  findDisk: (signal?: AbortSignal) => unwrap(apiClient.GET("/api/v1/info/disk", { signal })),

  /** Get Version */
  findVersion: (signal?: AbortSignal) => unwrap(apiClient.GET("/api/v1/info/version", { signal })),
};
