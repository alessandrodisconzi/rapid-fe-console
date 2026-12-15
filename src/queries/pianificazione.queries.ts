import { computed, toValue } from "vue";
import { keepPreviousData, useQuery } from "@tanstack/vue-query";
import { pianificazioneService } from "@/services/_generated/pianificazione.service";
import { keys } from "./keys";
import { useApiMutation, type Reactive } from "./_shared";

// ── Letture ─────────────────────────────────────────────────────────────
/** Calendario di produzione; senza `giorni` l'orizzonte è quello di default del backend. */
export const useCalendarioPianificazione = (
  giorni: Reactive<number | undefined> = undefined,
) =>
  useQuery({
    queryKey: computed(() =>
      keys.pianificazione.scope("calendario", toValue(giorni)),
    ),
    queryFn: ({ signal }) =>
      pianificazioneService.findCalendario(toValue(giorni), signal),
    placeholderData: keepPreviousData,
  });

export const useConfigurazionePianificazione = () =>
  useQuery({
    queryKey: keys.pianificazione.scope("configurazione"),
    queryFn: ({ signal }) => pianificazioneService.findConfigurazione(signal),
  });

export const useStandardPianificazione = () =>
  useQuery({
    queryKey: keys.pianificazione.scope("standard"),
    queryFn: ({ signal }) => pianificazioneService.findStandard(signal),
  });

// ── Scritture ───────────────────────────────────────────────────────────
// Configurazione, standard e ordini accodati determinano il calendario:
// invalidiamo l'intero dominio.
const pianificazione = [keys.pianificazione.all] as const;

export const useUpdateConfigurazionePianificazione = () =>
  useApiMutation(
    pianificazioneService.configurazione,
    "Errore nell'aggiornamento della configurazione della pianificazione",
    pianificazione,
  );

export const useAccodaOrdini = () =>
  useApiMutation(
    pianificazioneService.ordini,
    "Errore nell'accodamento degli ordini",
    pianificazione,
  );

export const useUpdateStandardPianificazione = () =>
  useApiMutation(
    (v: { id: number; ore: number }) =>
      pianificazioneService.standard(v.id, v.ore),
    "Errore nell'aggiornamento dello standard",
    pianificazione,
  );

export const useInizializzaStandard = () =>
  useApiMutation(
    (_: void) => pianificazioneService.standardInizializza(),
    "Errore nell'inizializzazione degli standard",
    pianificazione,
  );
