import createClient, { type Middleware } from "openapi-fetch";
import type { paths } from "../api-schema";
import type { DraftPaths } from "../api-schema.draft";
import { useAuthenticationStore } from "@/stores/authentication";
import { logger } from "@/utility/logger";

// const myMiddleware: Middleware = {
//   // async onRequest({ request, options }) {
//   //   // set "foo" header
//   //   request.headers.set("foo", "bar");
//   //   return request;
//   // },
//   // async onResponse({ request, response, options }) {
//   //   const { body, ...resOptions } = response;
//   //   // change status of response
//   //   return new Response(body, { ...resOptions, status: 200 });
//   // },
//   // async onError({ error }) {
//   //   // wrap errors thrown by fetch
//   //   sendMessageError("Si è verificato un errore. Riprova.");
//   //   return new Error(`Fetch error: ${error.message}`);
//   // },
// };

const UNPROTECTED_ROUTES = ["/api/v1/auth/login"];

const authMiddleware: Middleware = {
  async onRequest({ schemaPath, request }) {
    if (
      UNPROTECTED_ROUTES.some((pathname) => schemaPath.startsWith(pathname))
    ) {
      return undefined; // don’t modify request for certain paths
    }

    const { token } = useAuthenticationStore();
    if (token) {
      // for all other paths, set Authorization header as expected
      request.headers.set("Authorization", `Bearer ${token}`);
    }

    return request;
  },
};

const errorMiddleware: Middleware = {
  async onResponse({ response }) {
    // change status of response
    if (!response.ok) {
      logger.debug("API error response:", response.status, response.url);
    }
  },
  async onError({ error }) {
    // wrap errors thrown by fetch
    // sendMessageError(
    //   "Si è verificato un errore di connessione al server. Riprova.",
    // );
    const errorMessage = error instanceof Error ? error.message : String(error);
    return new Error(`Fetch error: ${errorMessage}`);
  },
};

// DraftPaths: endpoint non ancora sviluppati, serviti in dev dai mock MSW (src/moks)
export const apiClient = createClient<paths & DraftPaths>({
  baseUrl: `${import.meta.env.VITE_APP_BASEURL_API as string}`,
});

apiClient.use(authMiddleware);
apiClient.use(errorMiddleware);
