import { useQuery } from "@tanstack/vue-query";
import type { TableHeaderInputDto } from "@/services/api-schema";
import { tableHeadersService } from "@/services/_generated/table-headers.service";
import { tableHeadersServiceDraft } from "@/services/_draft/table-headers.service.draft";
import { keys } from "./keys";
import { useApiMutation } from "./_shared";

export const useTableHeaders = () => {
  const query = useQuery({
    queryKey: keys.tableHeaders.scope("list"),
    queryFn: ({ signal }) => tableHeadersService.findAll(signal),
  });

  const getTableHeaders = computed(() => {
    type TableHeaderGroup = { tableName: string; items: TableHeaderDto[] };
    const temp: TableHeaderGroup[] = [];
    const map: Record<string, TableHeaderGroup> = {};
    query.data.value?.forEach((item) => {
      if (item.tableName && !map[item.tableName]) {
        map[item.tableName] = { tableName: item.tableName, items: [] };
        temp.push(map[item.tableName]);
      }
      if (item.tableName) {
        map[item.tableName].items.push(item);
      }
    });
    temp.sort((a, b) => a.tableName.localeCompare(b.tableName));
    temp.forEach((group) => {
      group.items.sort(
        (a: TableHeaderDto, b: TableHeaderDto) =>
          a.role?.localeCompare(b.role ?? "") ?? 0,
      );
    });

    return temp;
  });

  const getTableHeader = computed(() => {
    return (tableName: string) => {
      const table = getTableHeaders.value.find(
        (a) => a.tableName === tableName,
      );
      return table;
    };
  });

  return {
    ...query,
    getTableHeaders,
    getTableHeader,
  };
};

export const useTableEntities = () =>
  useQuery({
    queryKey: keys.tableHeaders.scope("entities"),
    queryFn: ({ signal }) => tableHeadersService.findEntities(signal),
    staleTime: Infinity,
  });

/**
 * Le risposte paginate di tutte le tabelle contengono `displayedHeaders`:
 * dopo il salvataggio si invalida l'intera cache (`[]` è prefisso di ogni key).
 */
export const useSaveTableHeader = () =>
  useApiMutation(
    (body: TableHeaderInputDto) => tableHeadersService.create(body),
    "Errore nel salvataggio delle colonne",
    [[]],
  );

/** Endpoint in bozza (api-schema.draft.ts): finché il backend non lo rilascia la chiamata fallisce. */
export const useDeleteTableHeader = () =>
  useApiMutation(
    tableHeadersServiceDraft.remove,
    "Errore nella cancellazione della configurazione",
    [[]],
  );
