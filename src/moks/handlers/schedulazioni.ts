// Mock di un'API non ancora sviluppata: schedulazione dei team di lavoro per
// cliente (vedi DraftSchemas in api-schema.draft.ts).
import { delay } from "msw";
import { Faker, base, it } from "@faker-js/faker";
import type { DraftSchemas } from "@/services/api-schema.draft";
import { http } from "../http";

type Team = DraftSchemas["TeamSchedulazioneDTO"];
type Attivita = DraftSchemas["AttivitaSchedulazioneDTO"];

const REPARTI = [
  "Montaggio",
  "Saldatura",
  "Verniciatura",
  "Cablaggio",
  "Lavorazioni CNC",
  "Collaudo",
  "Manutenzione",
  "Logistica",
];
const LAVORAZIONI = [
  "Preparazione",
  "Assemblaggio",
  "Lavorazione",
  "Finitura",
  "Controllo qualità",
  "Imballaggio",
  "Revisione",
  "Installazione",
];
const COLORI = [
  "#3b82f6",
  "#8b5cf6",
  "#059669",
  "#d97706",
  "#dc2626",
  "#0891b2",
  "#db2777",
  "#4b5563",
];

/** Le date sono `format: date` → "YYYY-MM-DD" (in ora locale, niente shift UTC). */
const day = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

function progressOf(start: Date, end: Date, today: Date) {
  if (end < today) return 100;
  if (start > today) return 0;
  const total = end.getTime() - start.getTime() + 86_400_000;
  return Math.round(((today.getTime() - start.getTime()) / total) * 100);
}

/**
 * Dati generati con un Faker dedicato, seminato con l'id del cliente: ogni
 * cliente ha sempre la stessa schedulazione e non si altera il seed globale.
 */
function generate(clienteId: number): Team[] {
  const f = new Faker({ locale: [it, base], seed: clienteId });
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let nextId = clienteId * 1000;

  const reparti = f.helpers.arrayElements(REPARTI, { min: 3, max: 7 });
  const teams: Team[] = [];

  reparti.forEach((reparto, t) => {
    const colore = COLORI[t % COLORI.length];
    const attivita: Attivita[] = [];
    let cursor = addDays(today, -f.number.int({ min: 5, max: 40 }));

    for (let i = f.number.int({ min: 3, max: 7 }); i > 0; i--) {
      const start = addDays(cursor, f.number.int({ min: 0, max: 6 }));
      const end = addDays(start, f.number.int({ min: 1, max: 14 }));
      cursor = addDays(end, 1);

      // Ogni tanto dipende da un'attività di un team precedente già finita
      // const candidati = teams
      //   .flatMap((x) => x.attivita)
      //   .filter((a) => a.dataFine < day(start));
      // const pred = candidati.length
      //   ? f.helpers.maybe(() => f.helpers.arrayElement(candidati), {
      //       probability: 0.25,
      //     })
      //   : undefined;

      attivita.push({
        id: ++nextId,
        titolo: `${f.helpers.arrayElement(LAVORAZIONI)} ART-${f.string.numeric(4)}`,
        dataInizio: day(start),
        dataFine: day(end),
        avanzamento: progressOf(start, end, today),
        colore,
      });
    }

    teams.push({
      id: clienteId * 100 + t + 1,
      nome: `Team ${reparto}`,
      attivita,
    });
  });

  return teams;
}

const cache = new Map<number, Team[]>();

export const schedulazioniHandlers = [
  http.get("/api/v1/schedulazioni", async ({ query, response }) => {
    await delay();
    const clienteId = Number(query.get("clienteId"));
    if (!cache.has(clienteId)) cache.set(clienteId, generate(clienteId));
    return response(200).json(cache.get(clienteId)!);
  }),
];
