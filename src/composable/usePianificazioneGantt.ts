import { computed, toValue, type MaybeRefOrGetter } from "vue";
import { groupBy, sortBy } from "lodash-es";
import dayjs from "@/plugins/dayjs";
import type {
  DateRange,
  GanttHighlight,
  GanttRow,
  GanttTask,
} from "@/components/ui/charts/gantt";
import type {
  Calendario,
  Impostazioni,
  Previsione,
  Team,
} from "@/services/api-schema";

export type RaggruppamentoPianificazione = "squadra" | "cliente";

/** Ordine senza barre nella vista oppure con avvisi del motore di pianificazione */
export interface OrdineDaVerificare {
  id: string;
  numeroOrdine: string;
  cliente: string;
  squadra: string;
  motivi: string[];
}

const ORA = 3600;

const AVVISI: Record<string, string> = {
  CODA_BLOCCATA: "Coda della squadra bloccata da un ordine precedente",
  STANDARD_ASSENTE: "Tempo standard assente",
  STANDARD_ESAURITO: "Ore standard esaurite",
  CAPACITA_INSUFFICIENTE: "Capacità insufficiente",
};

/** "STANDARD_ASSENTE <matricola>" → "Tempo standard assente (<matricola>)" */
const testoAvviso = (avviso: string) => {
  const [codice, ...matricola] = avviso.split(" ");
  const testo = AVVISI[codice] ?? codice;
  return matricola.length ? `${testo} (${matricola.join(" ")})` : testo;
};

/** "YYYY-MM-DD" → Date locale (new Date("YYYY-MM-DD") sarebbe in UTC) */
const parseDay = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const formatDay = (s: string) => dayjs(parseDay(s)).format("DD/MM/YYYY");
const isWeekend = (s: string) => [0, 6].includes(parseDay(s).getDay());
const formatOre = (secondi: number) =>
  (secondi / ORA).toLocaleString("it-IT", { maximumFractionDigits: 1 });

const idOrdine = (p: Previsione) =>
  `${p.squadra}-${p.ordine?.ordineId ?? p.posizione}`;

/** Avanzamento 0-100: ore consuntivate sul totale delle ore standard */
const avanzamento = ({ ordine }: Previsione) => {
  let fatto = 0;
  let previsto = 0;
  for (const a of ordine?.articoli ?? []) {
    fatto += a.secondiConsuntivo ?? 0;
    previsto += (a.standardOre ?? 0) * ORA;
  }
  return previsto ? Math.min(100, Math.round((fatto / previsto) * 100)) : 0;
};

/** Un ordine = una barra, dal primo all'ultimo giorno con lavoro pianificato */
const toTask = (p: Previsione): GanttTask | undefined => {
  // "YYYY-MM-DD": l'ordine alfabetico coincide con quello cronologico
  const giorni = (p.blocchi ?? [])
    .map((b) => b.data)
    .filter((d): d is string => !!d)
    .sort();
  if (!giorni.length) return undefined;
  const title = [p.ordine?.numeroOrdine, p.ordine?.cliente]
    .filter(Boolean)
    .join(" - ");
  const progress = avanzamento(p);
  return {
    id: idOrdine(p),
    title,
    start: parseDay(giorni[0]),
    end: parseDay(giorni[giorni.length - 1]),
    progress,
    tooltip: [
      title,
      `Squadra: ${p.squadra}`,
      `Evasione stimata: ${p.evasioneStimata ? formatDay(p.evasioneStimata) : "non disponibile"}`,
      `Ore consuntivate sulle matricole aperte: ${progress}%`,
      ...(p.avvisi ?? []).map(testoAvviso),
    ].join("\n"),
  };
};

/**
 * Distribuisce le barre su più righe quando si sovrappongono (più ordini nello
 * stesso giorno). Restituisce sempre almeno una riga, anche senza barre.
 */
const disponi = (id: string, title: string, previsioni: Previsione[]) => {
  const barre = sortBy(
    previsioni.map(toTask).filter((t): t is GanttTask => !!t),
    (t) => t.start.getTime(),
  );
  const fineRighe: Date[] = []; // fine dell'ultima barra di ogni riga
  const tasks = barre.map((t) => {
    const libera = fineRighe.findIndex((fine) => fine < t.start);
    const riga = libera < 0 ? fineRighe.length : libera;
    fineRighe[riga] = t.end;
    return { ...t, rowId: `${id}|${riga}` };
  });
  const rows: GanttRow[] = Array.from(
    { length: Math.max(1, fineRighe.length) },
    (_, i) => ({ id: `${id}|${i}`, title }),
  );
  return { rows, tasks };
};

/** Unisce i giorni consecutivi con la stessa etichetta */
const unisciGiorni = (giorni: { data: string; label: string }[]) => {
  const out: (DateRange & { label: string })[] = [];
  for (const { data, label } of giorni) {
    const giorno = parseDay(data);
    const ultimo = out[out.length - 1];
    if (
      ultimo?.label === label &&
      dayjs(ultimo.end).add(1, "day").isSame(giorno, "day")
    )
      ultimo.end = giorno;
    else out.push({ start: giorno, end: giorno, label });
  }
  return out;
};

const compreso = (data: string, p: { dal: string; al: string }) =>
  p.dal <= data && data <= p.al;

/** Festività e chiusure aziendali; i weekend li disegna già il Gantt */
const evidenziaChiusure = (
  chiusi: string[],
  config?: Impostazioni,
): GanttHighlight[] =>
  unisciGiorni(
    chiusi
      .filter((d) => !isWeekend(d))
      .map((data) => ({
        data,
        // Il calendario non distingue festività e chiusure: lo fa la configurazione
        label: config
          ? (config.chiusure.find((c) => compreso(data, c))?.descrizione ??
            "Festività")
          : "Giorno non lavorativo",
      })),
  ).map((h) => ({
    ...h,
    id: `chiuso-${h.start.getTime()}`,
    variant: "closed",
  }));

/** Giorni lavorativi in cui l'indisponibilità degli operatori riduce la capacità */
const evidenziaIndisponibilita = (
  team: Team,
  lavorativi: string[],
  config: Impostazioni,
  rowIds: string[],
): GanttHighlight[] => {
  const base = Object.values(team.oreOperatori).reduce((a, b) => a + b, 0) * ORA;
  // Con una destinazione la variazione è un prestito a un'altra squadra
  const assenze = config.variazioni.filter(
    (v) => v.destinazione == null && team.oreOperatori[v.utenteId] != null,
  );
  const giorni = lavorativi.flatMap((data) => {
    const persi = assenze
      .filter((v) => compreso(data, v))
      .reduce(
        (tot, v) =>
          tot +
          (v.minutiGiornalieri != null
            ? v.minutiGiornalieri * 60
            : team.oreOperatori[v.utenteId] * ORA),
        0,
      );
    if (!persi) return [];
    const label = `Squadra ${team.nome}: capacità ridotta del ${Math.round((persi / base) * 100)}% (−${formatOre(persi)} h su ${formatOre(base)} h)`;
    return [{ data, label }];
  });
  return unisciGiorni(giorni).map((h) => ({
    ...h,
    id: `ridotta-${team.nome}-${h.start.getTime()}`,
    variant: "reduced",
    rowIds,
  }));
};

/** Adatta calendario e configurazione della pianificazione al componente Gantt */
export function usePianificazioneGantt(
  calendario: MaybeRefOrGetter<Calendario | undefined>,
  configurazione: MaybeRefOrGetter<Impostazioni | undefined>,
  raggruppamento: MaybeRefOrGetter<RaggruppamentoPianificazione>,
  clienteId: MaybeRefOrGetter<number | null | undefined>,
) {
  const previsioni = computed(() => {
    const id = toValue(clienteId);
    return (toValue(calendario)?.ordini ?? []).filter(
      (p) => p.squadra && (id == null || p.ordine?.clienteId === id),
    );
  });

  /** Giorni coperti dal calendario, senza le ripetizioni per squadra */
  const giorni = computed(() => {
    const chiusi = new Map<string, boolean>();
    for (const g of toValue(calendario)?.giorni ?? [])
      if (g.data) chiusi.set(g.data, !!g.chiuso);
    return sortBy([...chiusi], ([data]) => data);
  });

  const range = computed<DateRange | undefined>(() => {
    const g = giorni.value;
    if (!g.length) return undefined;
    return { start: parseDay(g[0][0]), end: parseDay(g[g.length - 1][0]) };
  });

  const gantt = computed(() => {
    const rows: GanttRow[] = [];
    const tasks: GanttTask[] = [];
    /** Righe che rappresentano ogni squadra, su cui segnalare la capacità ridotta */
    const righeSquadra = new Map<string, string[]>();

    const perSquadra = groupBy(previsioni.value, (p) => p.squadra);
    const perCliente = groupBy(previsioni.value, (p) => p.ordine?.clienteId);
    const nomeCliente = (p: Previsione) => p.ordine?.cliente ?? "—";

    if (toValue(raggruppamento) === "squadra") {
      // Tutte le squadre, anche quelle senza ordini
      const squadre = new Set(
        (toValue(calendario)?.giorni ?? []).flatMap((g) => g.squadra ?? []),
      );
      for (const p of previsioni.value) squadre.add(p.squadra!);
      for (const squadra of [...squadre].sort()) {
        const id = `s:${squadra}`;
        const clienti = sortBy(
          Object.entries(
            groupBy(perSquadra[squadra] ?? [], (p) => p.ordine?.clienteId),
          ),
          ([, ordini]) => nomeCliente(ordini[0]),
        );
        const figli = clienti.map(([c, ordini]) =>
          disponi(`${id}|c:${c}`, nomeCliente(ordini[0]), ordini),
        );
        rows.push({ id, title: squadra, children: figli.flatMap((f) => f.rows) });
        tasks.push(...figli.flatMap((f) => f.tasks));
        righeSquadra.set(squadra, [id]);
      }
    } else {
      const clienti = sortBy(Object.entries(perCliente), ([, ordini]) =>
        nomeCliente(ordini[0]),
      );
      for (const [c, ordini] of clienti) {
        const id = `c:${c}`;
        const squadre = sortBy(
          Object.entries(groupBy(ordini, (p) => p.squadra)),
          ([squadra]) => squadra,
        );
        const children: GanttRow[] = [];
        for (const [squadra, ordiniSquadra] of squadre) {
          const figlio = disponi(`${id}|s:${squadra}`, squadra, ordiniSquadra);
          children.push(...figlio.rows);
          tasks.push(...figlio.tasks);
          righeSquadra.set(squadra, [
            ...(righeSquadra.get(squadra) ?? []),
            ...figlio.rows.map((r) => r.id),
          ]);
        }
        rows.push({ id, title: nomeCliente(ordini[0]), children });
      }
    }
    return { rows, tasks, righeSquadra };
  });

  const highlights = computed<GanttHighlight[]>(() => {
    const config = toValue(configurazione);
    const chiusi = giorni.value.filter(([, c]) => c).map(([data]) => data);
    const lavorativi = giorni.value.filter(([, c]) => !c).map(([data]) => data);
    return [
      ...evidenziaChiusure(chiusi, config),
      ...(config?.squadre ?? []).flatMap((team) =>
        evidenziaIndisponibilita(
          team,
          lavorativi,
          config!,
          gantt.value.righeSquadra.get(team.nome) ?? [],
        ),
      ),
    ];
  });

  const daVerificare = computed<OrdineDaVerificare[]>(() =>
    previsioni.value.flatMap((p) => {
      const motivi = (p.avvisi ?? []).map(testoAvviso);
      if (!motivi.length && !p.blocchi?.length)
        motivi.push(
          p.evasioneStimata
            ? `Fuori dal periodo visualizzato, evasione stimata ${formatDay(p.evasioneStimata)}`
            : "Nessun lavoro pianificato",
        );
      if (!motivi.length) return [];
      return [
        {
          id: idOrdine(p),
          numeroOrdine: p.ordine?.numeroOrdine ?? "—",
          cliente: p.ordine?.cliente ?? "—",
          squadra: p.squadra ?? "—",
          motivi,
        },
      ];
    }),
  );

  return {
    rows: computed(() => gantt.value.rows),
    tasks: computed(() => gantt.value.tasks),
    highlights,
    range,
    daVerificare,
  };
}
