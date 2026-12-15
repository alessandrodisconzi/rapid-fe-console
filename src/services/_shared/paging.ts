export interface PageParams {
  /** Indice di pagina zero-based */
  page?: number;
  size?: number;
  /** Formato backend: "campo,asc|desc" */
  sort?: string[];
}

export interface SortItem {
  key: string;
  order?: string | boolean;
}

/** Converte il sortBy di Vuetify nel formato atteso dal backend. */
export const toSortParam = (items: readonly SortItem[] = []): string[] =>
  items.map(({ key, order }) => `${key},${String(order) === "desc" ? "desc" : "asc"}`);

/** Converte le options di v-data-table-server (page 1-based) in PageParams. */
export const toPageParams = (opts: {
  page: number;
  itemsPerPage: number;
  sortBy?: readonly SortItem[];
}): PageParams => ({
  page: opts.page - 1,
  size: opts.itemsPerPage,
  sort: toSortParam(opts.sortBy),
});
