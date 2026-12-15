const buildStatiFilter = ({ stati }: ArticoliFiltersUI): ArticoloFilter =>
  stati && stati?.length ? { stato: stati.map((el: StatoUI) => el.value) } : {};

const buildDateFilter = ({
  dateField,
  dateRange,
}: ArticoliFiltersUI): ArticoloFilter =>
  dateField && dateRange?.length
    ? {
        dateField: dateField.id,
        dateFrom: dateRange[0],
        dateTo: dateRange[dateRange.length - 1],
      }
    : {};

const buildCodiceArticoloFilter = ({
  codiciArticolo,
}: ArticoliFiltersUI): ArticoloFilter => {
  const id = (codiciArticolo ?? [])
    .map((el) => el.id)
    .filter((id): id is number => id !== undefined);
  return id.length ? { codiceArticolo: { id } } : {};
};

const buildOrdiniFilter = ({ ordini }: ArticoliFiltersUI): ArticoloFilter => {
  const id = (ordini ?? [])
    .map((el) => el.id)
    .filter((v): v is number => v !== undefined);
  return id.length ? { ordine: { id } } : {};
};

const buildClientiFilter = ({ clienti }: ArticoliFiltersUI): ArticoloFilter => {
  const id = (clienti ?? [])
    .map((el) => el.id)
    .filter((v): v is number => v !== undefined);
  return id.length ? { ordine: { cliente: { id } } } : {};
};

/** Stato dei filtri UI → body della ricerca NC. Funzione pura: testabile da sola. */
export const buildArticoloFilter = (
  filters: ArticoliFiltersUI,
): ArticoloFilter => ({
  ...buildStatiFilter(filters),
  ...buildDateFilter(filters),
  ...buildCodiceArticoloFilter(filters),
  ...buildClientiFilter(filters),
  ...buildOrdiniFilter(filters),
});
