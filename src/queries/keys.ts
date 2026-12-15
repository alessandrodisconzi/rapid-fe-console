const createKeys = <const D extends string>(domain: D) => ({
  /** Radice del dominio: invalidandola si invalida tutto ciò che riguarda l'entità. */
  all: [domain] as const,
  scope: <const S extends string>(scope: S, params: unknown = null) =>
    [domain, scope, params] as const,
});

export const keys = {
  users: createKeys("users"),
  roles: createKeys("roles"),
  permissions: createKeys("permissions"),
  clienti: createKeys("clienti"),
  ordini: createKeys("ordini"),
  articoli: createKeys("articoli"),
  nc: createKeys("non-conformita"),
  causali: createKeys("causali-nc"),
  cartellini: createKeys("cartellini"),
  codiciArticolo: createKeys("codici-articolo"),
  destinazioni: createKeys("destinazioni"),
  documenti: createKeys("documenti"),
  checklist: createKeys("checklist"),
  templates: createKeys("templates"),
  note: createKeys("note"),
  notifications: createKeys("notifications"),
  tableHeaders: createKeys("table-headers"),
  tipiDocumento: createKeys("tipi-documento"),
  system: createKeys("system"),
  schedulazioni: createKeys("schedulazioni"),
  pianificazione: createKeys("pianificazione"),
};
