import { computed, toValue } from "vue";
import { useQuery } from "@tanstack/vue-query";
import { TipoNota, type NotaDto } from "@/services/api-schema";
import { noteService } from "@/services/_generated/note.service";
import { keys } from "./keys";
import { hasValue, useApiMutation, type Reactive } from "./_shared";

export const useNote = (tipo: Reactive<TipoNota>, id: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.note.scope("list", { tipo: toValue(tipo), id: toValue(id) })),
    queryFn: ({ signal }) => noteService.findByTipoId(toValue(tipo), toValue(id) as number, signal),
    enabled: hasValue(id),
  });

/** Le entità mostrano il conteggio delle note. */
const tipoKeys: Record<TipoNota, readonly unknown[]> = {
  [TipoNota.ARTICOLO]: keys.articoli.all,
  [TipoNota.COD_ARTICOLO]: keys.codiciArticolo.all,
};

export const useCreateNota = () =>
  useApiMutation(
    (v: { tipo: TipoNota; id: number; body: NotaDto }) => noteService.create(v.tipo, v.id, v.body),
    "Errore nella creazione della nota",
    (v) => [keys.note.all, tipoKeys[v.tipo]],
  );

// Update/delete non conoscono il tipo: rinfrescano entrambe le entità.
const noteAndEntities = [keys.note.all, ...Object.values(tipoKeys)] as const;

export const useUpdateNota = () =>
  useApiMutation(
    (v: { idNota: number; body: NotaDto }) => noteService.update(v.idNota, v.body),
    "Errore nell'aggiornamento della nota",
    noteAndEntities,
  );

export const useDeleteNota = () =>
  useApiMutation(noteService.remove, "Errore nella cancellazione della nota", noteAndEntities);
