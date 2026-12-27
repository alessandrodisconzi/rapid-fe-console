// Arricchimento temporaneo di `POST /api/v1/ordini` (API reale): la ricerca la
// esegue il backend, qui si aggiungono solo i campi non ancora restituiti
// (vedi DraftSchemas in api-schema.draft.ts). Il resto degli endpoint degli
// ordini, dettaglio compreso, va direttamente al backend.
import { bypass } from "msw";
import { Faker, base, it } from "@faker-js/faker";
import type { components } from "@/services/api-schema";
import type { DraftSchemas } from "@/services/api-schema.draft";
import { http } from "../http";

type OrdineReale = components["schemas"]["OrdineMinimalDTO"];
type PaginaReale = components["schemas"]["CustomPagedModelOrdineMinimalDTO"];
type Ordine = DraftSchemas["OrdineMinimalDTO"];

/** Campi che il backend non conosce: non può usarli per ordinare. */
const CAMPI_BOZZA = ["codiceArticolo", "articoliEvasi", "articoliTotali", "progress"];

/**
 * Faker dedicato, seminato con l'id: lo stesso ordine ha sempre gli stessi dati,
 * in qualunque pagina o ricerca compaia. I campi già presenti nella risposta
 * reale hanno la precedenza su quelli fake.
 */
const arricchisci = (ordine: OrdineReale): Ordine => {
  const f = new Faker({ locale: [it, base], seed: ordine.id ?? 0 });
  const articoliTotali = f.number.int({ min: 1, max: 20 });
  const articoliEvasi =
    ordine.stato === "EVASO"
      ? articoliTotali
      : ordine.stato === "INSERITO"
        ? 0
        : f.number.int({ min: 0, max: articoliTotali - 1 });

  return {
    codiceArticolo: f.commerce.isbn(),
    articoliEvasi,
    articoliTotali,
    ...ordine,
  };
};

export const ordiniHandlers = [
  http.post("/api/v1/ordini", async ({ request, response }) => {
    const url = new URL(request.url);
    const sort = url.searchParams.getAll("sort");
    url.searchParams.delete("sort");
    for (const s of sort) {
      if (!CAMPI_BOZZA.includes(s.split(",")[0])) url.searchParams.append("sort", s);
    }

    // `bypass` evita che la richiesta venga intercettata di nuovo da questo handler
    const reale = await fetch(
      bypass(url, {
        method: "POST",
        headers: request.headers,
        body: await request.text(),
      }),
    );
    // Errori (401, 500, ...) restituiti così come sono
    if (!reale.ok) return response.untyped(reale);

    const pagina = (await reale.json()) as PaginaReale;
    return response(200).json({
      ...pagina,
      content: pagina.content?.map(arricchisci),
    });
  }),
];
