import { computed, toValue } from "vue";
import { useQuery } from "@tanstack/vue-query";
import type { CausaleNonConformitaRequestDto } from "@/services/api-schema";
import { causaliNonConformitaService } from "@/services/_generated/causali-non-conformita.service";
import { keys } from "./keys";
import { useApiMutation, type Reactive } from "./_shared";

/** `attiva` undefined → tutte le causali. */
export const useCausaliNc = (attiva?: Reactive<boolean | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.causali.scope("list", toValue(attiva))),
    queryFn: ({ signal }) =>
      causaliNonConformitaService.findAll(toValue(attiva), signal),
  });

// Le causali compaiono nelle NC e nelle loro statistiche.
const causaliAndNc = [keys.causali.all, keys.nc.all] as const;

export const useCreateCausaleNc = () =>
  useApiMutation(
    (body: CausaleNonConformitaRequestDto) =>
      causaliNonConformitaService.create(body),
    "Errore nella creazione della causale",
    causaliAndNc,
  );

export const useUpdateCausaleNc = () =>
  useApiMutation(
    (v: { id: number; body: CausaleNonConformitaRequestDto }) =>
      causaliNonConformitaService.update(v.id, v.body),
    "Errore nell'aggiornamento della causale",
    causaliAndNc,
  );

type CausaleChange = { id?: number; descrizione: string; attiva?: boolean };

/**
 * Salva in blocco le modifiche del dialog. Le chiamate sono sequenziali
 * (prima le disattivazioni, poi le modifiche, infine le nuove) per non far
 * collidere le descrizioni sul backend; l'invalidazione avviene una sola volta.
 */
export const useSaveCausaliNc = () =>
  useApiMutation(
    async (c: {
      created: CausaleChange[];
      updated: CausaleChange[];
      deleted: CausaleChange[];
    }) => {
      for (const d of c.deleted)
        await causaliNonConformitaService.remove(d.id!);
      for (const d of c.updated)
        await causaliNonConformitaService.update(d.id!, {
          descrizione: d.descrizione,
          attiva: d.attiva ?? true,
        });
      for (const d of c.created)
        await causaliNonConformitaService.create({
          descrizione: d.descrizione,
          attiva: true,
        });
    },
    "Errore nel salvataggio delle causali",
    causaliAndNc,
  );

export const useDeactivateCausaleNc = () =>
  useApiMutation(
    causaliNonConformitaService.remove,
    "Errore nella disattivazione della causale",
    causaliAndNc,
  );
