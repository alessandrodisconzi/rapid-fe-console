// Override temporaneo di API ordini GIÀ esistenti, per avere in risposta i
// campi non ancora restituiti dal backend (vedi DraftSchemas in api-schema.draft.ts).
import { delay } from "msw";
import type { ClienteDto, OrdineDto } from "@/services/api-schema";
import type { DraftSchemas } from "@/services/api-schema.draft";
import { http } from "../http";
import { faker, many, paginate } from "../utils";

type OrdineMinimal = DraftSchemas["OrdineMinimalDTO"];

/** Ordine completo (risposta del dettaglio) + campi aggiuntivi in bozza. */
type Ordine = OrdineDto &
  Pick<OrdineMinimal, "articoliEvasi" | "articoliTotali"> & { id: number };

// Stessi valori di StatoOrdineUI (src/utility/stati.ts)
const STATI = ["INSERITO", "IN_LAVORAZIONE", "SOSPESO", "EVADIBILE", "EVASO"] as const;

/** Le date degli ordini sono `format: date` → "YYYY-MM-DD". */
const day = (d: Date) => d.toISOString().slice(0, 10);

const clienti = many<ClienteDto>(10, (id) => ({
  id,
  codice: `CL${String(id).padStart(4, "0")}`,
  denominazione: faker.company.name(),
  partitaIva: faker.string.numeric(11),
  email: faker.internet.email().toLowerCase(),
}));

const ordini = many<Ordine>(57, (id) => {
  const stato = faker.helpers.arrayElement(STATI);
  const articoliTotali = faker.number.int({ min: 1, max: 20 });
  const articoliEvasi =
    stato === "EVASO"
      ? articoliTotali
      : stato === "INSERITO"
        ? 0
        : faker.number.int({ min: 0, max: articoliTotali - 1 });

  const dataOrdine = faker.date.past({ years: 2 });
  const dataConsegnaRichiesta = faker.date.soon({ days: 60, refDate: dataOrdine });
  const cliente = faker.helpers.arrayElement(clienti);

  return {
    id,
    numeroOrdine: `ORD-${faker.string.numeric(8)}`,
    rifOrdineCliente: faker.string.alphanumeric({ length: 10, casing: "upper" }),

    dataOrdine: day(dataOrdine),
    dataConsegnaRichiesta: day(dataConsegnaRichiesta),
    dataConsegnaStimata: faker.helpers.maybe(() =>
      day(faker.date.soon({ days: 30, refDate: dataConsegnaRichiesta })),
    ),
    dataConsegnaEffettiva:
      stato === "EVASO"
        ? day(faker.date.soon({ days: 30, refDate: dataConsegnaRichiesta }))
        : undefined,
    dataConsegnaMassima: faker.helpers.maybe(() =>
      day(faker.date.soon({ days: 90, refDate: dataConsegnaRichiesta })),
    ),

    stato,
    cliente,
    codiceArticolo: {
      id,
      codice: faker.commerce.isbn(),
      descrizione: faker.commerce.productName(),
      cliente,
    },
    articoli: articoliTotali,
    documenti: faker.number.int({ min: 0, max: 5 }),
    articoliEvasi,
    articoliTotali,
  };
});

/** Forma della lista: cliente e codice articolo appiattiti a stringa. */
const toMinimal = ({
  cliente,
  codiceArticolo,
  articoli: _articoli,
  documenti: _documenti,
  ...ordine
}: Ordine): OrdineMinimal => ({
  ...ordine,
  cliente: cliente?.denominazione,
  codiceArticolo: codiceArticolo?.codice,
});

const contains = (value: string | undefined, search: string | undefined) =>
  !search || (value ?? "").toLowerCase().includes(search.toLowerCase());

/** Il body della ricerca è un OrdineDTO: filtra solo sui campi valorizzati. */
const matches = (o: Ordine, f: OrdineDto) =>
  contains(o.numeroOrdine, f.numeroOrdine) &&
  contains(o.rifOrdineCliente, f.rifOrdineCliente) &&
  (!f.cliente?.id || o.cliente?.id === f.cliente.id) &&
  (!f.stato || o.stato === f.stato) &&
  (!f.dataOrdine || o.dataOrdine === f.dataOrdine);

export const ordiniHandlers = [
  http.post("/api/v1/ordini", async ({ request, query, response }) => {
    await delay();
    const filter = await request.json();
    const filtered = ordini.filter((o) => matches(o, filter)).map(toMinimal);

    return response(200).json({
      ...paginate(filtered, query),
      tableName: "ordini",
      headers: [
        "id",
        "numeroOrdine",
        "rifOrdineCliente",
        "cliente",
        "codiceArticolo",
        "dataOrdine",
        "dataConsegnaRichiesta",
        "dataConsegnaStimata",
        "dataConsegnaEffettiva",
        "dataConsegnaMassima",
        "stato",
        "articoliEvasi",
        "articoliTotali",
      ],
      displayedHeaders: [
        "numeroOrdine",
        "cliente",
        "dataOrdine",
        "dataConsegnaRichiesta",
        "stato",
      ],
    });
  }),

  http.get("/api/v1/ordini/{id}", async ({ params, response }) => {
    await delay();
    const ordine = ordini.find((o) => o.id === Number(params.id));
    if (ordine) return response(200).json(ordine);

    // Il 404 reale è application/problem+json (ProblemDetail), non tipizzabile con .json()
    return response.untyped(
      Response.json(
        { title: "Not Found", status: 404, detail: `Ordine ${params.id} non trovato` },
        { status: 404, headers: { "Content-Type": "application/problem+json" } },
      ),
    );
  }),
];
