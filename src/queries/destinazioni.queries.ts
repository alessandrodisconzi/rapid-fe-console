import { computed, toValue } from "vue";
import { useQuery } from "@tanstack/vue-query";
import type { DestinazioneDto } from "@/services/api-schema";
import { destinazioniService } from "@/services/_generated/destinazioni.service";
import { keys } from "./keys";
import { hasValue, useApiMutation, type Reactive } from "./_shared";

export const useDestinazioniByCliente = (idCliente: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.destinazioni.scope("by-cliente", toValue(idCliente))),
    queryFn: ({ signal }) =>
      destinazioniService.findByCliente(toValue(idCliente) as number, signal),
    enabled: hasValue(idCliente),
  });

export const useDestinazione = (id: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.destinazioni.scope("detail", toValue(id))),
    queryFn: ({ signal }) => destinazioniService.findById(toValue(id) as number, signal),
    enabled: hasValue(id),
  });

// Il cliente espone il conteggio delle destinazioni → invalidiamo anche `clienti`.
const destinazioniAndClienti = [keys.destinazioni.all, keys.clienti.all] as const;

export const useCreateDestinazione = () =>
  useApiMutation(
    (v: { idCliente: number; body: DestinazioneDto }) =>
      destinazioniService.cliente(v.idCliente, v.body),
    "Errore nella creazione della destinazione",
    destinazioniAndClienti,
  );

export const useUpdateDestinazione = () =>
  useApiMutation(
    (v: { id: number; body: DestinazioneDto }) => destinazioniService.update(v.id, v.body),
    "Errore nell'aggiornamento della destinazione",
    destinazioniAndClienti,
  );

export const useDeleteDestinazione = () =>
  useApiMutation(destinazioniService.remove, "Errore nella cancellazione della destinazione", destinazioniAndClienti);
