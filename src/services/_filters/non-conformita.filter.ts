import { TipoNonConformita, type ArticoloNonConformitaFilter } from "@/services/api-schema";
import type { NcFiltersUI } from "@/types";

const isTipoNc = (value: unknown): value is TipoNonConformita =>
  value === TipoNonConformita.INTERNA || value === TipoNonConformita.ESTERNA;

const buildDateFilter = ({ dateField, dateRange }: NcFiltersUI): ArticoloNonConformitaFilter =>
  dateField && dateRange?.length
    ? { dateField: dateField.id, dateFrom: dateRange[0], dateTo: dateRange[dateRange.length - 1] }
    : {};

const buildClientiFilter = ({ clienti }: NcFiltersUI): ArticoloNonConformitaFilter => {
  const id = (clienti ?? []).map((c) => c.id).filter((v): v is number => v !== undefined);
  return id.length ? { articolo: { ordine: { cliente: { id } } } } : {};
};

/** Stato dei filtri UI → body della ricerca NC. Funzione pura: testabile da sola. */
export const buildNcFilter = (filters: NcFiltersUI): ArticoloNonConformitaFilter => ({
  ...buildDateFilter(filters),
  ...(isTipoNc(filters.tipo) ? { tipo: filters.tipo } : {}),
  ...buildClientiFilter(filters),
});
