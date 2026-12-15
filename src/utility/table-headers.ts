import type { IdTitle } from "@/types";
import { logger } from "@/utility/logger";

const TableHeaders = Object.freeze({
  ID: { id: "id", title: "Id" },
  CLIENTE: { id: "cliente", title: "Cliente" },
  NUMERO_ORDINE: { id: "numeroOrdine", title: "Numero Ordine" },
  STATO: { id: "stato", title: "Stato" },
  RIF_ORDINE_CLIENTE: {
    id: "rifOrdineCliente",
    title: "Rif. Ordine Cliente",
  },
  TIPO: { id: "tipo", title: "Tipo" },
  DESCRIZIONE: { id: "descrizione", title: "Descrizione" },
  DESCRIZIONE_ESTESA: { id: "descrizioneEstesa", title: "Descrizione estesa" },
  DATA_ORDINE: { id: "dataOrdine", title: "Data Ordine" },
  DATA_CONSEGNA_RICHIESTA: {
    id: "dataConsegnaRichiesta",
    title: "Consegna Richiesta",
  },
  DATA_CONSEGNA_STIMATA: {
    id: "dataConsegnaStimata",
    title: "Consegna Stimata",
  },
  DATA_CONSEGNA_EFFETTIVA: {
    id: "dataConsegnaEffettiva",
    title: "Consegna Effettiva",
  },
  DATA_EVASIONE: {
    id: "dataEvasione",
    title: "Data Evasione",
  },
  DATA_CONSEGNA_MASSIMA: {
    id: "dataConsegnaMassima",
    title: "Consegna Massima",
  },
  DOCUMENTI: { id: "documenti", title: "Documenti" },
  ARTICOLI: { id: "articoli", title: "Articoli" },
  DATA_CONSEGNA_CONFERMATA: {
    id: "dataConsegnaConfermata",
    title: "Consegna Confermata",
  },
  MATRICOLA: { id: "matricola", title: "Matricola" },
  ORDINE: { id: "ordine", title: "Ordine" },
  CARTELLINI: { id: "cartellini", title: "Durata" },
  TIPO_DOCUMENTO: { id: "tipoDocumento", title: "Tipo Documento" },
  PERCORSO: { id: "percorso", title: "Percorso" },
  NOME_FILE: { id: "nomeFile", title: "Nome File" },
  DIMENSIONE: { id: "dimensione", title: "Dimensione" },
  USER_CREAZIONE: { id: "userCreazione", title: "Inserito Da" },
  DATA_CREAZIONE: { id: "dataCreazione", title: "Data Inserimento" },
  ARTICOLO: { id: "articolo", title: "Articolo" },
  CODICE_ARTICOLO: { id: "codiceArticolo", title: "Codice Articolo" },
  DESCRIZIONE_ARTICOLO: {
    id: "descrizioneArticolo",
    title: "Descrizione Articolo",
  },
  NOTA: { id: "nota", title: "Nota" },
  NOTE: { id: "note", title: "Note" },
  TIPOLOGIA: { id: "tipologia", title: "Lotto" },
  QUANTITA: { id: "quantita", title: "Pezzi" },
  STATO_CARTELLINO: { id: "statoCartellino", title: "Stato cartellino" },
  IN_PROGRESS: { id: "inProgress", title: "In lavorazione" },
  TEMPO_INIZIO: { id: "tempoInizio", title: "Inizio lavorazione" },
  TEMPO_FINE: { id: "tempoFine", title: "Fine lavorazione" },
  USER_ID: { id: "userId", title: "Id user" },
  USER_NAME: { id: "user", title: "Utente" },
  USER_EMAIL: { id: "email", title: "Email" },
  USER_RUOLO: { id: "role.description", title: "Ruolo" },
  USER_STATO: { id: "stato", title: "Stato" },
  USER_LASTLOGIN: { id: "lastLogin", title: "Ultimo login" },
  CHECKLIST: { id: "checklist", title: "Checklist" },
  CODICE_INTERNO_NC: { id: "codiceInternoNC", title: "Cod. NC" },
  CODICE_ESTERNO_NC: { id: "codiceClienteNC", title: "Cod. NC Cliente" },
  NOTA_CLIENTE: { id: "notaCliente", title: "Nota cliente" },
  NOTA_INTERNA: { id: "notaInterna", title: "Nota interna" },
  CODICE: { id: "codice", title: "Codice" },
  CODICE_LUNGO: { id: "codiceLungo", title: "Codice lungo" },
  GENERA_CONFORMITA: {
    id: "generaConformita",
    title: "Doc. Conf.",
  },
  NOTE_OPERATIVE: {
    id: "noteOperative",
    title: "Note Operative",
  },
  CAUSALE: {
    id: "causale",
    title: "Causale",
  },
  ACTIONS: { id: "actions", title: "Azioni" },
});

const headersById = Object.fromEntries(
  Object.values(TableHeaders).map((h) => [h.id, h]),
);

function mapperHeader(id: string) {
  const col = headersById[id];
  if (!col) {
    // Se la colonna non è presente tra le intestazioni note, restituisce un oggetto generico
    // con id e title uguali, così da evitare errori e mostrare comunque l'id come intestazione.
    logger.warn(`mapperHeader -> '${id}' non presente`);
    return { id, title: id };
  }
  return col;
}

type DisplayedOverride = {
  hidden?: boolean;
  align?: string;
  sortable?: boolean;
};

const displayedOverrides: Record<string, DisplayedOverride> = {
  id: { hidden: true, align: " d-none" },
  userId: { hidden: true, align: " d-none" },
  user: { hidden: true, align: " d-none" },
  descrizioneArticolo: { sortable: false },
  numeroOrdine: { sortable: false },
  cliente: { sortable: false },
  cartellini: { sortable: false },
  noteOperative: { sortable: false },
  actions: { sortable: false, align: "end" },
};

function getDisplayedHeader(base: IdTitle) {
  const overrides = displayedOverrides[base.id] || {};

  return {
    key: base.id,
    title: base.title,
    sortable: true,
    align: "start", // default value, can be overridden
    ...overrides,
  };
}

function getDisplayedHeaderConfig(id: string): DisplayedHeaderConfig {
  const base = mapperHeader(id); // prende id+title
  return getDisplayedHeader(base);
}

export {
  TableHeaders,
  getDisplayedHeaderConfig,
  getDisplayedHeader,
  mapperHeader,
};
