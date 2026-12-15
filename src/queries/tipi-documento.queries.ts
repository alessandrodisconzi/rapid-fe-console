import { computed, toValue } from "vue";
import { keepPreviousData, useQuery } from "@tanstack/vue-query";
import type { TipoDocumentoDto } from "@/services/api-schema";
import type { PageParams } from "@/services/_shared/paging";
import { tipiDocumentoService } from "@/services/_generated/tipi-documento.service";
import { keys } from "./keys";
import type { Reactive } from "./_shared";

export const useTipiDocumento = () =>
  useQuery({
    queryKey: keys.tipiDocumento.scope("list"),
    queryFn: ({ signal }) => tipiDocumentoService.findAll(signal),
    staleTime: 5 * 60_000, // anagrafica quasi statica
  });

export const useTipiDocumentoByFilter = (
  filter: Reactive<TipoDocumentoDto>,
  page: Reactive<PageParams> = {},
) =>
  useQuery({
    queryKey: computed(() =>
      keys.tipiDocumento.scope("filter", { filter: toValue(filter), page: toValue(page) }),
    ),
    queryFn: ({ signal }) => tipiDocumentoService.search(toValue(filter), toValue(page), signal),
    placeholderData: keepPreviousData,
  });
