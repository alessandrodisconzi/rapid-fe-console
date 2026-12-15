import type { RequestHandler } from "msw";
import { fornitoriHandlers } from "./handlers/fornitori";
import { ordiniHandlers } from "./handlers/ordini";
import { schedulazioniHandlers } from "./handlers/schedulazioni";

/**
 * Elenco degli handler attivi. Le richieste non intercettate da nessun
 * handler proseguono verso il backend reale (onUnhandledFrame: "bypass").
 *
 * Per mockare temporaneamente un endpoint GIÀ esistente basta aggiungere qui
 * un handler sullo stesso path: ha la precedenza sulla chiamata reale.
 */
export const handlers: RequestHandler[] = [
  ...fornitoriHandlers,
  ...ordiniHandlers,
  ...schedulazioniHandlers,
];
