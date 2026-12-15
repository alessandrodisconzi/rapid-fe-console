---
name: mock-api
description: Aggiunge, modifica o rimuove mock MSW con dati faker per API backend non ancora sviluppate (o da sovrascrivere temporaneamente) in questo progetto. Usala quando l'utente chiede di "mockare", "simulare", "finte" API/endpoint, dati fake, o quando un endpoint usato dal frontend non esiste ancora in api-schema.ts. Copre anche la rimozione del mock quando il backend rilascia l'endpoint.
---

# Mock delle API (MSW + openapi-msw + faker)

Il progetto ha già un'infrastruttura MSW v3 configurata. **Non reinstallare né riconfigurare** MSW: aggiungi solo contratti e handler.

## Architettura esistente (non modificare senza motivo)

| File | Ruolo |
|---|---|
| `vite.config.mts` | `command === "serve" && msw({ mode: "worker-only" })`: serve `mockServiceWorker.js` solo in dev. Nessun file in `public/`, niente nel build. |
| `src/main.ts` | `enableMocking()` avvia il worker prima di `app.mount`, solo se `import.meta.env.DEV` e `VITE_ENABLE_MOCKS === "true"`. Import dinamico → MSW/faker esclusi dal bundle di produzione. |
| `.env.development` | `VITE_ENABLE_MOCKS=true` (tipizzato in `src/vite-env.d.ts`). |
| `src/services/api-schema.draft.ts` | `DraftPaths` / `DraftSchemas`: contratti delle API non ancora sviluppate, **stesso formato di openapi-typescript** di `api-schema.ts` (che è generato: non toccarlo a mano). |
| `src/services/_shared/client.ts` | `createClient<paths & DraftPaths>`: l'`apiClient` può già chiamare gli endpoint in bozza in modo tipizzato. |
| `src/moks/http.ts` | `createOpenApiHttp<paths & DraftPaths>({ baseUrl: VITE_APP_BASEURL_API senza slash finale })`. Usare sempre questo `http`, non quello di `msw`. |
| `src/moks/utils.ts` | `faker` (= `fakerIT`, seed fisso), `many(count, id => T)`, `paginate(items, query)` che restituisce `{ content, page }` come i `CustomPagedModel*` (page zero-based, sort `"campo,asc|desc"`). |
| `src/moks/handlers/<risorsa>.ts` | Un file per risorsa, esporta `<risorsa>Handlers`. |
| `src/moks/handlers.ts` | Aggrega tutti gli handler nell'array `handlers`. |
| `src/moks/browser.ts` | `setupWorker(...handlers)`, `start({ serviceWorker: { url: BASE_URL + "mockServiceWorker.js" }, onUnhandledFrame: "bypass" })`. |

Le richieste senza handler vanno al backend reale (`bypass`). Un handler su un path **esistente** ha la precedenza sulla chiamata reale (utile per override temporanei).

Nota: il nome della cartella è `moks` (non `mocks`), lasciarlo così.

## Aggiungere un'API non ancora sviluppata

1. **Contratto** — in `src/services/api-schema.draft.ts`:
   - DTO in `DraftSchemas` (riusa `components["schemas"][...]` di `api-schema.ts` quando possibile, es. `PageMetadata`).
   - Path in `DraftPaths` con la struttura openapi-typescript completa: `parameters`, metodo con `parameters { query?, header?, path?, cookie? }`, `requestBody?`, `responses { <status>: { headers, content: { "application/json": T } } }`, e gli altri metodi a `?: never`. Copia lo stile dalle voci esistenti.
   - Path con prefisso `/api/v1/...` come le API reali.
   - Le liste paginate seguono la forma `CustomPagedModel<X>DTO` (`content`, `page`, `tableName`, `headers`, `displayedHeaders`).
2. **Handler** — crea `src/moks/handlers/<risorsa>.ts`:
   ```ts
   import { delay } from "msw";
   import type { DraftSchemas } from "@/services/api-schema.draft";
   import { http } from "../http";
   import { faker, many, paginate } from "../utils";

   const items = many<DraftSchemas["XDTO"]>(50, (id) => ({ id, nome: faker.company.name() /* ... */ }));

   export const xHandlers = [
     http.get("/api/v1/x", async ({ query, response }) => {
       await delay();
       return response(200).json({ ...paginate(items, query), tableName: "x" });
     }),
     http.get("/api/v1/x/{id}", async ({ params, response }) => {
       await delay();
       const item = items.find((i) => i.id === Number(params.id));
       return item ? response(200).json(item) : response(404).empty();
     }),
   ];
   ```
   - Usa `response(status).json(...)` / `.empty()` di openapi-msw per la type-safety sullo status/body dichiarato.
   - Per POST/PUT/DELETE muta l'array in memoria (`items.push`, `splice`) così le liste restano coerenti nella sessione.
   - Genera dati realistici in italiano con `faker` (date in ISO string, id numerici).
   - Path fuori schema: `http.untyped.<metodo>(...)` (evitare se possibile).
3. **Registra** l'array in `src/moks/handlers.ts`: `[...fornitoriHandlers, ...xHandlers]`.
4. **Service/query** (se serve al frontend): i service in `src/services/_generated` sono generati da `api-schema.ts`, quindi per le API in bozza scrivi un service a mano fuori da `_generated` usando `apiClient` + `unwrap` (stesso stile dei generati), e le query TanStack in `src/queries`.
5. **Verifica**: `npx vue-tsc -b` (ignora l'errore preesistente su `@/_helpers/table-headers` in `useTableTransform.ts` se ancora presente).

## Sovrascrivere temporaneamente un'API esistente

Aggiungi solo l'handler (passo 2–3) sul path già presente in `api-schema.ts`: tipi già disponibili, nessun contratto in bozza.

## Quando il backend rilascia l'endpoint

1. `npm run generate:all` (rigenera `api-schema.ts` e i service).
2. Rimuovi la voce da `DraftPaths`/`DraftSchemas` e l'eventuale service scritto a mano (sostituito dal generato).
3. Rimuovi il file handler e la sua voce in `handlers.ts`.
4. `npx vue-tsc -b` per trovare gli usi da adeguare a eventuali differenze di contratto.

## Note

- Il mock `fornitori` (`handlers/fornitori.ts` + voci in `api-schema.draft.ts`) è solo un **esempio**: può essere rimosso quando ci sono mock reali.
- In MSW v3 l'opzione è `onUnhandledFrame` (non più `onUnhandledRequest`).
- `.env.development.local` (gitignored) può sovrascrivere `VITE_BASE_PATH`; l'URL del worker usa `import.meta.env.BASE_URL` e si adatta da solo.
- Per disattivare i mock: `VITE_ENABLE_MOCKS=false` nel file env.
