// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { ActionSubType } from "@/services/api-schema";
import type { QueryOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap, unwrapVoid } from "@/services/_shared/unwrap";

export const notificationsService = {
  /** Get all notifications */
  findAll: (query: QueryOf<"findByDestinatario"> = {}, signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/notifications", { params: { query }, signal })),

  /** Set notification read */
  read: (id: number) =>
    unwrapVoid(apiClient.PATCH("/api/v1/notifications/{id}/read", { params: { path: { id } } })),

  /** Send notification with action */
  action: (query: QueryOf<"sendNotificationAction">) =>
    unwrapVoid(apiClient.POST("/api/v1/notifications/action", { params: { query } })),

  /** Send an action */
  actionUpdate: (username: string, subType: ActionSubType) =>
    unwrapVoid(
      apiClient.POST("/api/v1/notifications/action-update", {
        params: { query: { username, subType } },
      }),
    ),

  /** Send a message */
  message: (query: QueryOf<"sendMessage">) =>
    unwrapVoid(apiClient.POST("/api/v1/notifications/message", { params: { query } })),

  /** Set all notification read */
  readAll: () => unwrapVoid(apiClient.PATCH("/api/v1/notifications/read-all")),

  /** Send notification with text */
  text: (query: QueryOf<"sendNotificationMessage">) =>
    unwrapVoid(apiClient.POST("/api/v1/notifications/text", { params: { query } })),

  /** Get unread notifications count */
  findUnreadCount: (signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/notifications/unread/count", { signal })),
};
