// composables/useCausaliDraft.ts
import { computed, ref, watch, type Ref } from "vue";

export interface CausaleDraft {
  key: string;
  id?: number;
  descrizione: string;
  attiva: boolean;
}

let seq = 0;
const toDraft = (c: CausaleNonConformitaDto): CausaleDraft => ({
  key: `e-${c.id}`,
  id: c.id,
  descrizione: c.descrizione || "",
  attiva: c.attiva ?? true,
});

export function useCausaliDraft(source: Ref<CausaleNonConformitaDto[]>) {
  const drafts = ref<CausaleDraft[]>([]);
  const originals = computed(() => new Map(source.value.map((c) => [c.id, c])));

  const reset = () => {
    drafts.value = source.value.map(toDraft);
  };
  watch(source, reset, { immediate: true });

  const findDraft = (key: string) => drafts.value.find((d) => d.key === key);

  const add = (descrizione: string) => {
    drafts.value.push({
      key: `n-${++seq}`,
      descrizione: descrizione.trim(),
      attiva: true,
    });
  };

  const update = (key: string, descrizione: string) => {
    const draft = findDraft(key);
    if (draft) draft.descrizione = descrizione.trim();
  };

  const toggle = (key: string) => {
    const draft = findDraft(key);
    if (draft) draft.attiva = !draft.attiva;
  };

  const changes = computed(() => ({
    created: drafts.value.filter((d) => d.id === undefined),
    updated: drafts.value.filter((d) => {
      if (d.id === undefined) return false;
      const o = originals.value.get(d.id);
      return d.descrizione !== o?.descrizione || d.attiva !== (o?.attiva ?? true);
    }),
  }));

  const isDirty = computed(
    () => changes.value.created.length + changes.value.updated.length > 0,
  );

  const isDuplicate = (descrizione: string, ignoreKey?: string) =>
    drafts.value.some(
      (d) =>
        d.key !== ignoreKey &&
        d.descrizione.toLowerCase() === descrizione.trim().toLowerCase(),
    );

  return { drafts, changes, isDirty, add, update, toggle, reset, isDuplicate };
}
