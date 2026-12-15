// composables/useCausaliDraft.ts
import { computed, ref, watch, type Ref } from "vue";

export interface CausaleDraft {
  key: string;
  id?: number;
  descrizione: string;
  attiva?: boolean;
  deleted?: boolean;
}

let seq = 0;
const toDraft = (c: CausaleNonConformitaDto): CausaleDraft => ({
  key: `e-${c.id}`,
  id: c.id,
  descrizione: c.descrizione || "",
  attiva: c.attiva,
});

export function useCausaliDraft(source: Ref<CausaleNonConformitaDto[]>) {
  const drafts = ref<CausaleDraft[]>([]);
  const originals = computed(
    () => new Map(source.value.map((c) => [c.id, c.descrizione])),
  );

  const reset = () => {
    drafts.value = source.value.map(toDraft);
  };
  watch(source, reset, { immediate: true });

  const visible = computed(() => drafts.value.filter((d) => !d.deleted));
  const findDraft = (key: string) => drafts.value.find((d) => d.key === key);

  const add = (descrizione: string) => {
    drafts.value.push({ key: `n-${++seq}`, descrizione: descrizione.trim() });
  };

  const update = (key: string, descrizione: string) => {
    const draft = findDraft(key);
    if (draft) draft.descrizione = descrizione.trim();
  };

  const remove = (key: string) => {
    const draft = findDraft(key);
    if (!draft) return;
    if (draft.id === undefined)
      drafts.value = drafts.value.filter((d) => d.key !== key);
    else draft.deleted = true;
  };

  const changes = computed(() => ({
    created: drafts.value.filter((d) => d.id === undefined && !d.deleted),
    updated: drafts.value.filter(
      (d) =>
        d.id !== undefined &&
        !d.deleted &&
        d.descrizione !== originals.value.get(d.id),
    ),
    deleted: drafts.value.filter((d) => d.id !== undefined && d.deleted),
  }));

  const isDirty = computed(() => {
    const { created, updated, deleted } = changes.value;
    return created.length + updated.length + deleted.length > 0;
  });

  const isDuplicate = (descrizione: string, ignoreKey?: string) =>
    visible.value.some(
      (d) =>
        d.key !== ignoreKey &&
        d.descrizione.toLowerCase() === descrizione.trim().toLowerCase(),
    );

  return { visible, changes, isDirty, add, update, remove, reset, isDuplicate };
}
