<script setup lang="ts">
import { FilterService } from "@primevue/core/api";
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { PickListFilterEvent } from "primevue/picklist";
import type { Ref } from "vue";
import type { ClienteDto } from "@/services/api-schema";

type Cliente = Pick<ClienteDto, "id" | "codice" | "denominazione">;
/** [disponibili, associati], come i valori di PickList */
type Liste<T> = [T, T];

const props = defineProps<{ userId: number }>();

// Fornito da <DynamicDialog />: istanza della dialog che contiene questo componente
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");

const FILTER_FIELDS = ["denominazione", "codice"];

const {
  data: assignables,
  isFetching: isFetchingAssignables,
  isError: isAssignablesError,
} = useAssignableClienti(() => props.userId);
const {
  data: user,
  isFetching: isFetchingUser,
  isError: isUserError,
} = useUser(() => props.userId);

const isError = computed(() => isAssignablesError.value || isUserError.value);

const toOptions = (clienti: ClienteDto[] = []): Cliente[] =>
  clienti
    .map(({ id, codice, denominazione }) => ({ id, codice, denominazione }))
    .sort(byDenominazione);

const byDenominazione = (a: Cliente, b: Cliente) =>
  (a.denominazione ?? "").localeCompare(b.denominazione ?? "");

const clienti = ref<Liste<Cliente[]>>();
const selection = ref<Liste<Cliente[]>>([[], []]);
const filters = ref<Liste<string>>(["", ""]);

// Il salvataggio sostituisce tutte le associazioni: si attende la fine dei caricamenti,
// poi le liste non si ricaricano più per non perdere le modifiche in corso.
watchEffect(() => {
  if (clienti.value) return;
  if (isFetchingAssignables.value || isFetchingUser.value || isError.value)
    return;
  if (!assignables.value || !user.value) return;
  clienti.value = [
    toOptions(assignables.value),
    toOptions(user.value.clienti),
  ];
});

// L'ordine non ha significato per l'API: le liste restano alfabetiche dopo ogni spostamento
const onUpdateClienti = ([source, target]: Cliente[][]) => {
  clienti.value = [
    [...source].sort(byDenominazione),
    [...target].sort(byDenominazione),
  ];
};

const onFilter = ({ type, value }: PickListFilterEvent) => {
  filters.value[type === "source" ? 0 : 1] = value;
};

// ── Seleziona tutti: agisce solo sulle righe visibili con la ricerca attiva ──
const headers = computed(() =>
  (["Clienti disponibili", "Clienti associati"] as const).map((label, i) => {
    const options = clienti.value?.[i] ?? [];
    const visible: Cliente[] = filters.value[i]
      ? FilterService.filter(options, FILTER_FIELDS, filters.value[i], "contains")
      : options;
    const selectedIds = new Set(selection.value[i].map((c) => c.id));
    const selectedVisible = visible.filter((c) => selectedIds.has(c.id)).length;
    return {
      label,
      total: options.length,
      selected: selectedIds.size,
      visible,
      all: visible.length > 0 && selectedVisible === visible.length,
      some: selectedVisible > 0 && selectedVisible < visible.length,
    };
  }),
);

const toggleAll = (index: 0 | 1, checked: boolean) => {
  const { visible } = headers.value[index];
  const visibleIds = new Set(visible.map((c) => c.id));
  const others = selection.value[index].filter((c) => !visibleIds.has(c.id));
  const next: Liste<Cliente[]> = [...selection.value];
  next[index] = checked ? [...others, ...visible] : others;
  selection.value = next;
};

const { mutate: assignClienti, isPending: isSaving } = useAssignClienti();

const onSave = () => {
  if (!clienti.value) return;

  assignClienti(
    { id: props.userId, clienti: clienti.value[1].map((c) => c.id) },
    {
      onSuccess: () => {
        sendMessageSuccess("I clienti sono stati associati con successo");
        dialogRef?.value.close();
      },
    },
  );
};
</script>
<template>
  <div class="flex flex-col gap-4">
    <!-- "Sposta tutti" è nascosto: sposterebbe anche i clienti esclusi dalla ricerca -->
    <PickList
      v-if="clienti"
      :modelValue="clienti"
      @update:modelValue="onUpdateClienti"
      v-model:selection="selection"
      dataKey="id"
      :filterBy="FILTER_FIELDS"
      sourceFilterPlaceholder="Cerca cliente"
      targetFilterPlaceholder="Cerca cliente"
      :showSourceControls="false"
      :showTargetControls="false"
      :moveAllToTargetProps="{ class: 'hidden!' }"
      :moveAllToSourceProps="{ class: 'hidden!' }"
      scrollHeight="20rem"
      @filter="onFilter"
    >
      <template
        v-for="(slot, i) in ['sourceheader', 'targetheader'] as const"
        :key="slot"
        #[slot]
      >
        <div class="flex items-center gap-2" @click.stop>
          <Checkbox
            :inputId="`${slot}-all`"
            :modelValue="headers[i].all"
            :indeterminate="headers[i].some"
            :disabled="!headers[i].visible.length"
            binary
            @update:modelValue="toggleAll(i as 0 | 1, $event)"
          />
          <Label :for="`${slot}-all`">
            {{ headers[i].label }} ({{ headers[i].total }})
          </Label>
          <span
            v-if="headers[i].selected"
            class="ml-auto text-sm text-surface-500"
          >
            {{ headers[i].selected }} selezionati
          </span>
        </div>
      </template>
      <template #option="{ option, selected }">
        <div class="flex items-center gap-2 w-full min-w-0">
          <Checkbox :modelValue="selected" binary readonly :tabindex="-1" />
          <span class="truncate">{{ option.denominazione }}</span>
          <span class="ml-auto text-sm opacity-70">{{ option.codice }}</span>
        </div>
      </template>
    </PickList>
    <Message v-else-if="isError" severity="error">
      Impossibile caricare i clienti
    </Message>
    <div v-else class="flex justify-center py-12"><ProgressSpinner /></div>
    <div class="flex justify-end gap-2">
      <Button severity="secondary" @click="dialogRef?.close()">Cancel</Button>
      <Button
        label="Salva"
        :disabled="!clienti"
        :loading="isSaving"
        @click="onSave"
      />
    </div>
  </div>
</template>
<style scoped></style>
