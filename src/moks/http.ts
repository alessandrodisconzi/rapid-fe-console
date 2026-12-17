import { createOpenApiHttp } from "openapi-msw";
import type { ApiPaths } from "@/services/api-schema.draft";

/**
 * `http` tipizzato su API reali + API in bozza: path, params, query, body e
 * response vengono controllati sullo schema OpenAPI.
 * Per path fuori schema usare `http.untyped`.
 */
export const http = createOpenApiHttp<ApiPaths>({
  baseUrl: String(import.meta.env.VITE_APP_BASEURL_API).replace(/\/+$/, ""),
});
