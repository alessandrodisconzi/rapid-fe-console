import type { operations, paths } from "@/services/api-schema";

/** Tipo dei query params di una operation OpenAPI (solo per operation che li dichiarano). */
export type QueryOf<K extends keyof operations> = NonNullable<
  operations[K]["parameters"]["query"]
>;

type HttpMethod = "get" | "post" | "put" | "patch" | "delete";

/**
 * Tipo del body JSON di un endpoint, ricavato da path + metodo
 * (stabile, a differenza degli operationId tipo "update_12" generati da springdoc).
 */
export type BodyOf<P extends keyof paths, M extends HttpMethod & keyof paths[P]> =
  NonNullable<paths[P][M]> extends {
    requestBody?: { content: { "application/json": infer Body } };
  }
    ? Body
    : never;
