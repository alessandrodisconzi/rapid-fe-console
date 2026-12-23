/**
 * Contratti delle API NON ancora sviluppate dal backend.
 *
 * Stesso formato generato da openapi-typescript in `api-schema.ts`, così:
 *  - `apiClient` può già chiamarle in modo tipizzato;
 *  - gli handler MSW (`src/moks`) le possono mockare con type-safety.
 *
 * Quando il backend rilascia l'endpoint e `npm run generate:api` lo porta in
 * `api-schema.ts`, rimuovere la voce da qui (e il relativo mock in `src/moks`).
 */
import type { components, paths } from "./api-schema";

type PageMetadata = components["schemas"]["PageMetadata"];

export interface DraftSchemas {
  /** Attività pianificata di un team (barra del Gantt). */
  AttivitaSchedulazioneDTO: {
    /** Format: int64 */
    id: number;
    titolo: string;
    /** Format: date — primo giorno */
    dataInizio: string;
    /** Format: date — ultimo giorno (inclusivo) */
    dataFine: string;
    /** 0-100 */
    avanzamento: number;
    colore?: string;
    /** id delle attività predecessore (finish-to-start) */
    dipendeDa?: number[];
  };
  /** Team di lavoro con le sue attività (riga del Gantt). */
  TeamSchedulazioneDTO: {
    /** Format: int64 */
    id: number;
    nome: string;
    attivita: DraftSchemas["AttivitaSchedulazioneDTO"][];
  };
  // ESEMPIO — sostituire con i DTO reali concordati col backend
  FornitoreDTO: {
    id: number;
    ragioneSociale: string;
    partitaIva: string;
    email?: string;
    telefono?: string;
    citta?: string;
    attivo: boolean;
    dataCreazione: string;
  };
  CustomPagedModelFornitoreDTO: {
    content?: DraftSchemas["FornitoreDTO"][];
    page?: PageMetadata;
    tableName?: string;
    headers?: string[];
    displayedHeaders?: string[];
  };
  /**
   * Estende l'OrdineMinimalDTO reale con i campi non ancora restituiti dal
   * backend in `POST /api/v1/ordini`.
   */
  OrdineMinimalDTO: components["schemas"]["OrdineMinimalDTO"] & {
    codiceArticolo?: string;
    /** Format: int32 */
    articoliEvasi?: number;
    /** Format: int32 */
    articoliTotali?: number;
  };
  CustomPagedModelOrdineMinimalDTO: Omit<
    components["schemas"]["CustomPagedModelOrdineMinimalDTO"],
    "content"
  > & {
    content?: DraftSchemas["OrdineMinimalDTO"][];
  };
}

export interface DraftPaths {
  /** Schedulazione dei team di lavoro per un cliente. */
  "/api/v1/schedulazioni": {
    parameters: { query?: never; header?: never; path?: never; cookie?: never };
    get: {
      parameters: {
        query: { clienteId: number };
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        200: {
          headers: { [name: string]: unknown };
          content: {
            "application/json": DraftSchemas["TeamSchedulazioneDTO"][];
          };
        };
      };
    };
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  // ESEMPIO — sostituire con gli endpoint reali concordati col backend
  "/api/v1/fornitori": {
    parameters: { query?: never; header?: never; path?: never; cookie?: never };
    get: {
      parameters: {
        query?: {
          search?: string;
          page?: number;
          size?: number;
          sort?: string[];
        };
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        200: {
          headers: { [name: string]: unknown };
          content: {
            "application/json": DraftSchemas["CustomPagedModelFornitoreDTO"];
          };
        };
      };
    };
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/api/v1/fornitori/{id}": {
    parameters: { query?: never; header?: never; path?: never; cookie?: never };
    get: {
      parameters: {
        query?: never;
        header?: never;
        path: { id: number };
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        200: {
          headers: { [name: string]: unknown };
          content: { "application/json": DraftSchemas["FornitoreDTO"] };
        };
        404: {
          headers: { [name: string]: unknown };
          content?: never;
        };
      };
    };
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  /** Cancellazione di una configurazione delle colonne (non ancora sviluppata). */
  "/api/v1/table-headers/{id}": {
    parameters: { query?: never; header?: never; path?: never; cookie?: never };
    get?: never;
    put?: never;
    post?: never;
    delete: {
      parameters: {
        query?: never;
        header?: never;
        path: { id: number };
        cookie?: never;
      };
      requestBody?: never;
      responses: {
        200: {
          headers: { [name: string]: unknown };
          content?: never;
        };
      };
    };
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  /**
   * Endpoint GIÀ esistente in api-schema.ts: qui si dichiara solo il metodo che
   * cambia (risposta con i campi in più); `ApiPaths` unisce le due voci.
   * NON dichiarare gli altri metodi a `?: never`: annullerebbero quelli reali
   * (es. `get?: never` rende inutilizzabile `GET /api/v1/ordini`).
   */
  "/api/v1/ordini": {
    post: {
      parameters: {
        query?: {
          /** @description Zero-based page index (0..N) */
          page?: number;
          /** @description The size of the page to be returned */
          size?: number;
          /** @description Sorting criteria in the format: property,(asc|desc). Default sort order is ascending. Multiple sort criteria are supported. */
          sort?: string[];
        };
        header?: never;
        path?: never;
        cookie?: never;
      };
      requestBody: {
        content: {
          "application/json": components["schemas"]["OrdineDTO"];
        };
      };
      responses: {
        200: {
          headers: { [name: string]: unknown };
          content: { "application/json": DraftSchemas["CustomPagedModelOrdineMinimalDTO"] };
        };
      };
    };
  };
}

/**
 * API reali + API in bozza. Sui path in comune i metodi in bozza sostituiscono
 * quelli reali: con `paths & DraftPaths` un metodo nuovo su un path esistente
 * (dichiarato `?: never` in api-schema.ts) risulterebbe `never`.
 */
export type ApiPaths = Omit<paths, keyof DraftPaths> & {
  [P in keyof DraftPaths]: P extends keyof paths
    ? Omit<paths[P], keyof DraftPaths[P]> & DraftPaths[P]
    : DraftPaths[P];
};
