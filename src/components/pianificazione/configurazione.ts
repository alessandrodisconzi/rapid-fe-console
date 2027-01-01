import dayjs from "@/plugins/dayjs";
import type { Impostazioni } from "@/services/api-schema";

/** Limiti imposti dal backend */
export const MAX_NOME_SQUADRA = 80;
export const MAX_ORE = 24;
export const MAX_PERCENTUALE = 100;

export interface OperatoreForm {
  utenteId: number;
  ore: number | null;
}

export interface SquadraForm {
  /** Identifica la riga anche mentre si cambia il nome */
  key: string;
  nome: string;
  operatori: OperatoreForm[];
  clienti: number[];
}

interface PeriodoForm {
  key: string;
  dal: Date | null;
  al: Date | null;
}

export interface ChiusuraForm extends PeriodoForm {
  descrizione: string;
}

export interface VariazioneForm extends PeriodoForm {
  utenteId: number | null;
  /** `key` della squadra a cui è prestato l'operatore; null = indisponibile */
  destinazione: string | null;
  /** null = intera giornata */
  minuti: number | null;
}

export interface ConfigurazioneForm {
  percentuale: number | null;
  squadre: SquadraForm[];
  chiusure: ChiusuraForm[];
  variazioni: VariazioneForm[];
}

let contatore = 0;
export const nuovaKey = () => `r${++contatore}`;

// Date locali, senza conversioni UTC: il backend usa giorni senza orario
const parseDay = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const formatDay = (d: Date | null) => (d ? dayjs(d).format("YYYY-MM-DD") : "");

export const toForm = (c: Impostazioni): ConfigurazioneForm => {
  const squadre = c.squadre.map((s) => ({
    key: nuovaKey(),
    nome: s.nome,
    operatori: Object.entries(s.oreOperatori).map(([id, ore]) => ({
      utenteId: Number(id),
      ore,
    })),
    clienti: [...s.clienti],
  }));
  return {
    percentuale: c.percentuale,
    squadre,
    chiusure: c.chiusure.map((x) => ({
      key: nuovaKey(),
      descrizione: x.descrizione,
      dal: parseDay(x.dal),
      al: parseDay(x.al),
    })),
    variazioni: c.variazioni.map((v) => ({
      key: nuovaKey(),
      utenteId: v.utenteId,
      destinazione:
        squadre.find((s) => s.nome === v.destinazione)?.key ?? null,
      dal: parseDay(v.dal),
      al: parseDay(v.al),
      minuti: v.minutiGiornalieri ?? null,
    })),
  };
};

/** Le righe incomplete producono valori vuoti: va inviato solo dopo `valida` */
export const toBody = (f: ConfigurazioneForm): Impostazioni => ({
  percentuale: f.percentuale ?? 0,
  squadre: f.squadre.map((s) => ({
    nome: s.nome.trim(),
    oreOperatori: Object.fromEntries(
      s.operatori.map((o) => [o.utenteId, o.ore ?? 0]),
    ),
    clienti: [...s.clienti].sort((a, b) => a - b),
  })),
  chiusure: f.chiusure.map((c) => ({
    descrizione: c.descrizione.trim(),
    dal: formatDay(c.dal),
    al: formatDay(c.al),
  })),
  variazioni: f.variazioni.map((v) => ({
    utenteId: v.utenteId ?? 0,
    destinazione: f.squadre
      .find((s) => s.key === v.destinazione)
      ?.nome.trim(),
    dal: formatDay(v.dal),
    al: formatDay(v.al),
    minutiGiornalieri: v.minuti ?? undefined,
  })),
});

const errorePeriodo = ({ dal, al }: PeriodoForm) => {
  if (!dal || !al) return "Indica le date di inizio e fine";
  return formatDay(al) < formatDay(dal)
    ? "La fine precede l'inizio"
    : undefined;
};

/**
 * Stesse regole del backend, che risponde con un solo errore alla volta e con
 * gli id al posto dei nomi. Restituisce gli errori per `key` della riga
 * ("percentuale" per il campo omonimo).
 */
export const valida = (
  f: ConfigurazioneForm,
  /** Id degli utenti assegnabili; undefined se l'elenco non è disponibile */
  attivi?: Set<number>,
): Record<string, string> => {
  const errori: Record<string, string> = {};
  const segnala = (key: string, errore?: string | false) => {
    if (errore && !errori[key]) errori[key] = errore;
  };

  segnala("percentuale", !f.percentuale && "Indica un valore tra 1 e 100");

  const nomi = new Set<string>();
  const squadraDi = new Map<number, { squadra: SquadraForm; ore: number }>();
  for (const s of f.squadre) {
    const nome = s.nome.trim();
    segnala(s.key, !nome && "Il nome è obbligatorio");
    segnala(s.key, nomi.has(nome) && "Esiste già una squadra con questo nome");
    nomi.add(nome);
    segnala(s.key, !s.operatori.length && "Aggiungi almeno un operatore");
    segnala(
      s.key,
      s.operatori.some((o) => !o.ore) &&
        "Indica le ore giornaliere di ogni operatore",
    );
    segnala(
      s.key,
      !!attivi &&
        s.operatori.some((o) => !attivi.has(o.utenteId)) &&
        "Rimuovi gli operatori non più attivi",
    );
    for (const o of s.operatori)
      squadraDi.set(o.utenteId, { squadra: s, ore: o.ore ?? 0 });
  }

  for (const c of f.chiusure) {
    segnala(c.key, !c.descrizione.trim() && "La descrizione è obbligatoria");
    segnala(c.key, errorePeriodo(c));
  }

  f.variazioni.forEach((v, i) => {
    if (v.utenteId == null) return segnala(v.key, "Scegli un operatore");
    segnala(v.key, errorePeriodo(v));
    const base = squadraDi.get(v.utenteId);
    if (!base)
      return segnala(v.key, "L'operatore non fa parte di nessuna squadra");
    segnala(
      v.key,
      v.destinazione === base.squadra.key &&
        "L'operatore fa già parte di questa squadra",
    );
    segnala(
      v.key,
      v.minuti != null &&
        v.minuti > base.ore * 60 &&
        `L'operatore lavora al massimo ${base.ore * 60} minuti al giorno`,
    );
    const sovrapposta = f.variazioni
      .slice(0, i)
      .some(
        (p) =>
          p.utenteId === v.utenteId &&
          formatDay(p.dal) <= formatDay(v.al) &&
          formatDay(v.dal) <= formatDay(p.al),
      );
    segnala(
      v.key,
      sovrapposta && "Si sovrappone a un'altra variazione dell'operatore",
    );
  });

  return errori;
};
