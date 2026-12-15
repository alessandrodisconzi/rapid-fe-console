import { computed, toValue } from "vue";
import { useQuery } from "@tanstack/vue-query";
import { schedulazioniServiceDraft } from "@/services/_draft/schedulazioni.service.draft";
import { keys } from "./keys";
import { hasValue, type Reactive } from "./_shared";

export const useSchedulazioniByCliente = (clienteId: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.schedulazioni.scope("by-cliente", toValue(clienteId))),
    queryFn: ({ signal }) =>
      schedulazioniServiceDraft.findByCliente(toValue(clienteId) as number, signal),
    enabled: hasValue(clienteId),
  });
