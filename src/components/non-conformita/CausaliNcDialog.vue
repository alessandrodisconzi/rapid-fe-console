<script setup lang="ts">
import { Check, Pencil, Plus, Times } from "@primeicons/vue";
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";

// Fornito da <DynamicDialog />: istanza della dialog che contiene questo componente
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");

const { data: causali, isSuccess, isPending } = useCausaliNc();
const safeCausali = computed(() =>
  isSuccess.value ? (causali.value ?? []) : [],
);

// Le modifiche restano in bozza finché non si preme "Salva"
const { drafts, changes, isDirty, add, update, toggle, isDuplicate } =
  useCausaliDraft(safeCausali);

const newValue = ref("");
const editingKey = ref<string | null>(null);
const editValue = ref("");

const canAdd = computed(
  () => !!newValue.value.trim() && !isDuplicate(newValue.value),
);
const canConfirmEdit = computed(
  () =>
    !!editValue.value.trim() &&
    !isDuplicate(editValue.value, editingKey.value ?? undefined),
);

const onAdd = () => {
  if (!canAdd.value) return;
  add(newValue.value);
  newValue.value = "";
};

const startEdit = (key: string, descrizione: string) => {
  editingKey.value = key;
  editValue.value = descrizione;
};
const cancelEdit = () => (editingKey.value = null);
const confirmEdit = () => {
  if (!editingKey.value || !canConfirmEdit.value) return;
  update(editingKey.value, editValue.value);
  cancelEdit();
};

const { mutate: saveCausali, isPending: isSaving } = useSaveCausaliNc();

const save = () => {
  if (!isDirty.value) return dialogRef?.value.close();
  saveCausali(changes.value, {
    onSuccess: () => {
      sendMessageSuccess("Le causali sono state salvate con successo");
      dialogRef?.value.close();
    },
  });
};
</script>
<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-col gap-1">
      <InputGroup>
        <InputText
          v-model="newValue"
          placeholder="Nuova causale"
          autocomplete="off"
          autofocus
          :invalid="!!newValue && !canAdd"
          @keyup.enter="onAdd"
        />
        <Button :disabled="!canAdd" aria-label="Aggiungi" @click="onAdd">
          <Plus />
        </Button>
      </InputGroup>
      <small v-if="newValue && !canAdd" class="text-red-500">
        Causale vuota o già presente
      </small>
    </div>

    <div class="max-h-96 overflow-y-auto">
      <div v-if="isPending" class="py-3 text-sm text-muted-color">
        Caricamento…
      </div>
      <ul v-else class="divide-y divide-surface-200 dark:divide-surface-700">
        <li
          v-for="item in drafts"
          :key="item.key"
          class="flex items-center gap-2 py-1"
        >
          <template v-if="editingKey === item.key">
            <InputText
              v-model="editValue"
              size="small"
              autofocus
              fluid
              :invalid="!canConfirmEdit"
              @keyup.enter="confirmEdit"
              @keyup.esc="cancelEdit"
            />
            <Button
              text
              size="small"
              aria-label="Conferma"
              :disabled="!canConfirmEdit"
              @click="confirmEdit"
            >
              <Check />
            </Button>
            <Button
              text
              size="small"
              severity="secondary"
              aria-label="Annulla"
              @click="cancelEdit"
            >
              <Times />
            </Button>
          </template>
          <template v-else>
            <span
              class="flex-1"
              :class="{ 'text-muted-color line-through': !item.attiva }"
            >
              {{ item.descrizione }}
            </span>
            <Button
              text
              size="small"
              severity="secondary"
              aria-label="Modifica"
              @click="startEdit(item.key, item.descrizione)"
            >
              <Pencil />
            </Button>
            <ToggleSwitch
              v-tooltip.left="item.attiva ? 'Disattiva' : 'Attiva'"
              :modelValue="item.attiva"
              :aria-label="item.attiva ? 'Disattiva' : 'Attiva'"
              @update:modelValue="toggle(item.key)"
            />
          </template>
        </li>
        <li v-if="!drafts.length" class="py-3 text-sm text-muted-color">
          Nessuna causale
        </li>
      </ul>
    </div>

    <div class="flex justify-end gap-2">
      <Button severity="secondary" @click="dialogRef?.close()">Annulla</Button>
      <Button
        label="Salva"
        :disabled="!isDirty"
        :loading="isSaving"
        @click="save"
      />
    </div>
  </div>
</template>
<style scoped></style>
