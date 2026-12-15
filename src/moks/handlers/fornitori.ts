// ESEMPIO di mock per un'API non ancora sviluppata (vedi api-schema.draft.ts).
import { delay } from "msw";
import type { DraftSchemas } from "@/services/api-schema.draft";
import { http } from "../http";
import { faker, many, paginate } from "../utils";

type Fornitore = DraftSchemas["FornitoreDTO"];

const fornitori = many<Fornitore>(57, (id) => ({
  id,
  ragioneSociale: faker.company.name(),
  partitaIva: faker.string.numeric(11),
  email: faker.internet.email().toLowerCase(),
  telefono: faker.phone.number(),
  citta: faker.location.city(),
  attivo: faker.datatype.boolean({ probability: 0.85 }),
  dataCreazione: faker.date.past({ years: 3 }).toISOString(),
}));

export const fornitoriHandlers = [
  http.get("/api/v1/fornitori", async ({ query, response }) => {
    await delay();
    const search = query.get("search")?.toLowerCase();
    const filtered = search
      ? fornitori.filter((f) => f.ragioneSociale.toLowerCase().includes(search))
      : fornitori;

    return response(200).json({
      ...paginate(filtered, query),
      tableName: "fornitori",
      headers: ["id", "ragioneSociale", "partitaIva", "email", "telefono", "citta", "attivo", "dataCreazione"],
      displayedHeaders: ["ragioneSociale", "partitaIva", "citta", "attivo"],
    });
  }),

  http.get("/api/v1/fornitori/{id}", async ({ params, response }) => {
    await delay();
    const fornitore = fornitori.find((f) => f.id === Number(params.id));
    return fornitore ? response(200).json(fornitore) : response(404).empty();
  }),
];
