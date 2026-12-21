<script setup lang="ts">
import draggable from "vuedraggable";
import { Copy, GripVertical, ListCheck, Plus, Trash } from "@primeicons/vue";
import {
  CHECKLIST_TIPI,
  checklistTipo,
  newChecklistDomandaDraft,
  type ChecklistDomandaDraft,
} from "@/composable/useChecklistDraft";

// Elenco ordinabile delle domande di una checklist: modifica testo, tipo e obbligatorietà
const domande = defineModel<ChecklistDomandaDraft[]>({ required: true });
const { showErrors = false, disabled = false } = defineProps<{
  /** Evidenzia le domande senza testo (dopo un tentativo di salvataggio) */
  showErrors?: boolean;
  disabled?: boolean;
}>();

const inputId = (key: string) => `domanda-${key}`;

const focusDomanda = async (key: string) => {
  await nextTick();
  const el = document.getElementById(inputId(key)) as HTMLInputElement | null;
  el?.focus();
  el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
};

// La nuova domanda eredita il tipo di quella precedente: di solito si inseriscono a gruppi
const insertAt = (index: number) => {
  const prev = domande.value[index - 1] ?? domande.value.at(-1);
  const draft = newChecklistDomandaDraft(prev?.tipo);
  domande.value.splice(index, 0, draft);
  focusDomanda(draft.key);
};

const add = () => insertAt(domande.value.length);

const duplicate = (index: number) => {
  const source = domande.value[index];
  if (!source) return;
  const copy = { ...source, key: newChecklistDomandaDraft().key };
  domande.value.splice(index + 1, 0, copy);
  focusDomanda(copy.key);
};

const remove = (index: number) => {
  domande.value.splice(index, 1);
};

const isInvalid = (d: ChecklistDomandaDraft) =>
  showErrors && !d.domanda.trim();
</script>

<template>
  <div class="flex flex-col gap-2">
    <div
      v-if="!domande.length"
      class="border-surface flex flex-col items-center gap-3 rounded-border border border-dashed px-4 py-10 text-center"
    >
      <ListCheck class="text-muted-color size-8" />
      <div>
        <div class="font-semibold">Nessuna domanda</div>
        <div class="text-muted-color text-sm">
          Aggiungi la prima domanda della checklist.
        </div>
      </div>
      <Button :disabled="disabled" @click="add">
        <Plus />
        Aggiungi domanda
      </Button>
    </div>

    <template v-else>
      <div
        class="text-muted-color hidden items-center gap-3 px-2 text-sm font-semibold md:flex"
      >
        <span class="w-14"></span>
        <span class="flex-1">Domanda</span>
        <span class="w-44">Tipo</span>
        <span class="w-36">Obbligatoria</span>
        <span class="w-20"></span>
      </div>

      <draggable
        v-model="domande"
        item-key="key"
        handle=".drag-handle"
        ghost-class="drag-ghost"
        :animation="150"
        :disabled="disabled"
        class="flex flex-col gap-2"
      >
        <template #item="{ element, index }">
          <div
            class="domanda-row border-surface bg-surface-0 dark:bg-surface-900 flex flex-wrap items-center gap-3 rounded-border border p-2 md:flex-nowrap"
          >
            <div class="flex w-14 shrink-0 items-center gap-1">
              <span
                class="drag-handle text-muted-color flex cursor-grab items-center p-1"
                v-tooltip="'Trascina per riordinare'"
                aria-hidden="true"
              >
                <GripVertical />
              </span>
              <span class="text-muted-color w-6 text-right text-sm tabular-nums">
                {{ index + 1 }}
              </span>
            </div>

            <div class="flex min-w-60 flex-1 flex-col gap-1">
              <InputText
                :id="inputId(element.key)"
                v-model="element.domanda"
                :invalid="isInvalid(element)"
                :disabled="disabled"
                placeholder="Testo della domanda"
                :aria-label="`Domanda ${index + 1}`"
                fluid
                @keydown.enter.prevent="insertAt(index + 1)"
              />
              <Message
                v-if="isInvalid(element)"
                severity="error"
                size="small"
                variant="simple"
              >
                Il testo è obbligatorio
              </Message>
            </div>

            <Select
              v-model="element.tipo"
              :options="CHECKLIST_TIPI"
              optionLabel="label"
              optionValue="value"
              :disabled="disabled"
              :aria-label="`Tipo domanda ${index + 1}`"
              class="w-44"
            >
              <template #value="{ value }">
                <Tag
                  :value="checklistTipo(value).label"
                  :severity="checklistTipo(value).severity"
                />
              </template>
              <template #option="{ option }">
                <Tag :value="option.label" :severity="option.severity" />
              </template>
            </Select>

            <label class="flex w-36 cursor-pointer items-center gap-2">
              <ToggleSwitch
                v-model="element.obbligatorio"
                :disabled="disabled"
              />
              <span class="text-sm">{{ element.obbligatorio ? "Sì" : "No" }}</span>
            </label>

            <div class="flex w-20 justify-end">
              <Button
                iconOnly
                severity="secondary"
                rounded
                size="small"
                variant="text"
                :disabled="disabled"
                v-tooltip="'Duplica'"
                aria-label="Duplica domanda"
                @click="duplicate(index)"
              >
                <Copy />
              </Button>
              <Button
                iconOnly
                severity="danger"
                rounded
                size="small"
                variant="text"
                :disabled="disabled"
                v-tooltip="'Elimina'"
                aria-label="Elimina domanda"
                @click="remove(index)"
              >
                <Trash />
              </Button>
            </div>
          </div>
        </template>
      </draggable>

      <div>
        <Button
          severity="secondary"
          variant="text"
          :disabled="disabled"
          v-tooltip.right="'Oppure premi Invio in una domanda'"
          @click="add"
        >
          <Plus />
          Aggiungi domanda
        </Button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.drag-ghost {
  opacity: 0.4;
  border-style: dashed;
}
.drag-handle:active {
  cursor: grabbing;
}
</style>
