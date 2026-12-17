<script setup lang="ts">
import { FilterService } from "@primevue/core/api";
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { PickListFilterEvent } from "primevue/picklist";
import type { Ref } from "vue";
import type { UserDto } from "@/services/api-schema";

type Utente = {
  id: number;
  nome: string;
  username?: string;
  /** Utenza del cliente, non un operatore interno */
  cliente?: boolean;
};
/** [disponibili, associati], come i valori di PickList */
type Liste<T> = [T, T];

const props = defineProps<{ clienteId: number }>();

// Fornito da <DynamicDialog />: istanza della dialog che contiene questo componente
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");

const FILTER_FIELDS = ["nome", "username"];

const {
  data: assignables,
  isFetching: isFetchingAssignables,
  isError: isAssignablesError,
} = useAssignableUsers(() => props.clienteId);
const {
  data: cliente,
  isFetching: isFetchingCliente,
  isError: isClienteError,
} = useCliente(() => props.clienteId);

const isError = computed(
  () => isAssignablesError.value || isClienteError.value,
);

const byNome = (a: Utente, b: Utente) => a.nome.localeCompare(b.nome);

const toOptions = (users: UserDto[] = []): Utente[] =>
  users
    .map(({ id, name, lastName, username, cliente }) => ({
      id: id!,
      nome: [lastName, name].filter(Boolean).join(" ") || (username ?? ""),
      username,
      cliente,
    }))
    .sort(byNome);

const utenti = ref<Liste<Utente[]>>();
const selection = ref<Liste<Utente[]>>([[], []]);
const filters = ref<Liste<string>>(["", ""]);

// Il salvataggio sostituisce tutte le associazioni: si attende la fine dei caricamenti,
// poi le liste non si ricaricano più per non perdere le modifiche in corso.
watchEffect(() => {
  if (utenti.value) return;
  if (isFetchingAssignables.value || isFetchingCliente.value || isError.value)
    return;
  if (!assignables.value || !cliente.value) return;
  utenti.value = [
    toOptions(assignables.value),
    toOptions(cliente.value.users),
  ];
});

// L'ordine non ha significato per l'API: le liste restano alfabetiche dopo ogni spostamento
const onUpdateUtenti = ([source, target]: Utente[][]) => {
  utenti.value = [[...source].sort(byNome), [...target].sort(byNome)];
};

const onFilter = ({ type, value }: PickListFilterEvent) => {
  filters.value[type === "source" ? 0 : 1] = value;
};

// ── Seleziona tutti: agisce solo sulle righe visibili con la ricerca attiva ──
const headers = computed(() =>
  (["Utenti disponibili", "Utenti associati"] as const).map((label, i) => {
    const options = utenti.value?.[i] ?? [];
    const visible: Utente[] = filters.value[i]
      ? FilterService.filter(options, FILTER_FIELDS, filters.value[i], "contains")
      : options;
    const selectedIds = new Set(selection.value[i].map((u) => u.id));
    const selectedVisible = visible.filter((u) => selectedIds.has(u.id)).length;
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
  const visibleIds = new Set(visible.map((u) => u.id));
  const others = selection.value[index].filter((u) => !visibleIds.has(u.id));
  const next: Liste<Utente[]> = [...selection.value];
  next[index] = checked ? [...others, ...visible] : others;
  selection.value = next;
};

const { mutate: assignUsers, isPending: isSaving } = useAssignUsers();

const onSave = () => {
  if (!utenti.value) return;

  assignUsers(
    { id: props.clienteId, users: utenti.value[1].map((u) => u.id) },
    {
      onSuccess: () => {
        sendMessageSuccess("Gli utenti sono stati associati con successo");
        dialogRef?.value.close();
      },
    },
  );
};
</script>
<template>
  <div class="flex flex-col gap-4">
    <!-- "Sposta tutti" è nascosto: sposterebbe anche gli utenti esclusi dalla ricerca -->
    <PickList
      v-if="utenti"
      :modelValue="utenti"
      @update:modelValue="onUpdateUtenti"
      v-model:selection="selection"
      dataKey="id"
      :filterBy="FILTER_FIELDS"
      sourceFilterPlaceholder="Cerca utente"
      targetFilterPlaceholder="Cerca utente"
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
          <span class="truncate">{{ option.nome }}</span>
          <Tag v-if="option.cliente" value="Cliente" severity="info" />
          <span class="ml-auto text-sm opacity-70">{{ option.username }}</span>
        </div>
      </template>
    </PickList>
    <Message v-else-if="isError" severity="error">
      Impossibile caricare gli utenti
    </Message>
    <div v-else class="flex justify-center py-12"><ProgressSpinner /></div>
    <div class="flex justify-end gap-2">
      <Button severity="secondary" @click="dialogRef?.close()">Annulla</Button>
      <Button
        label="Salva"
        :disabled="!utenti"
        :loading="isSaving"
        @click="onSave"
      />
    </div>
  </div>
</template>
<style scoped></style>
