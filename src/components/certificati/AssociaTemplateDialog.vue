<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import type {
  CodiceArticoloDto,
  TemplateCategoria,
} from "@/services/api-schema";

const props = defineProps<{
  templateId: number;
  categoria: TemplateCategoria;
}>();

// Fornito da <DynamicDialog />: istanza della dialog che contiene questo componente
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");

const clienteId = ref<number>();
const codiceArticoloId = ref<number>();

const { data: clienti, isPending: isLoadingClienti } = useClienti();

// Solo i codici articolo del cliente scelto: senza cliente non si carica nulla
const filter = computed(
  () => ({ cliente: { id: clienteId.value } }) as CodiceArticoloDto,
);
const { data: codiciArticolo, isFetching: isLoadingCodici } =
  useCodiciArticoloByFilter(
    filter,
    { size: 9999, sort: ["descrizione,asc"] },
    () => clienteId.value != null,
  );

// Cambiando cliente l'articolo scelto non è più valido
watch(clienteId, () => (codiceArticoloId.value = undefined));

// Il backend sceglie il template cercando una sola associazione per cliente/articolo
// nella categoria: la stessa coppia non può stare su due template.
const { data: templates } = useTemplates(() => props.categoria);
const templateInConflitto = computed(() => {
  if (clienteId.value == null) return undefined;
  return templates.value?.find((t) =>
    t.templateDocumenti?.some(
      (a) =>
        a.cliente?.id === clienteId.value &&
        (a.codiceArticolo?.id ?? undefined) === codiceArticoloId.value,
    ),
  );
});
const isDuplicata = computed(() => !!templateInConflitto.value);

const { mutate: create, isPending: isSaving } = useCreateTemplateDocumento();

const onSave = () => {
  if (clienteId.value == null || isDuplicata.value) return;

  create(
    {
      idTemplate: props.templateId,
      categoria: props.categoria,
      clienteId: clienteId.value,
      codiceArticoloId: codiceArticoloId.value,
    },
    {
      onSuccess: () => {
        sendMessageSuccess("Associazione creata");
        dialogRef?.value.close();
      },
    },
  );
};
</script>
<template>
  <div class="flex flex-col gap-4">
    <c-select
      id="cliente"
      label="Cliente"
      required
      dense
      v-model="clienteId"
      :options="clienti"
      optionLabel="denominazione"
      optionValue="id"
      :filterFields="['denominazione', 'codice']"
      placeholder="Seleziona il cliente"
      :loading="isLoadingClienti"
      :disabled="isSaving"
      filter
      autoFilterFocus
      checkmark
    >
      <template #option="{ option }">
        <span class="truncate">{{ option.denominazione }}</span>
        <span class="ml-auto pl-2 text-sm opacity-70">{{ option.codice }}</span>
      </template>
    </c-select>

    <c-select
      id="codiceArticolo"
      label="Articolo"
      hint="Senza articolo il template vale per tutti gli articoli del cliente."
      dense
      v-model="codiceArticoloId"
      :options="codiciArticolo?.content"
      optionLabel="descrizione"
      optionValue="id"
      :filterFields="['descrizione', 'codice']"
      :placeholder="clienteId ? 'Tutti gli articoli del cliente' : 'Seleziona prima il cliente'"
      :loading="isLoadingCodici"
      :disabled="!clienteId || isSaving"
      emptyMessage="Nessun articolo per questo cliente"
      filter
      autoFilterFocus
      showClear
      checkmark
    >
      <template #option="{ option }">
        <span class="truncate">{{ option.descrizione }}</span>
        <span class="ml-auto pl-2 text-sm opacity-70">{{ option.codice }}</span>
      </template>
    </c-select>

    <Message v-if="templateInConflitto" severity="warn" size="small">
      <template v-if="templateInConflitto.id === templateId">
        Questa associazione esiste già
      </template>
      <template v-else>
        Questa associazione è già usata dal certificato
        {{ templateInConflitto.titolo ?? templateInConflitto.codice }}
      </template>
    </Message>

    <div class="flex justify-end gap-2">
      <Button severity="secondary" @click="dialogRef?.close()">Annulla</Button>
      <Button
        label="Salva"
        :disabled="clienteId == null || isDuplicata"
        :loading="isSaving"
        @click="onSave"
      />
    </div>
  </div>
</template>
