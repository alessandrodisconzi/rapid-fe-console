<script setup lang="ts">
import { Copy, InfoCircle, PenToSquare, Trash } from "@primeicons/vue";
import type { DataTableSortMeta } from "primevue/datatable";
import { useConfirm } from "primevue/useconfirm";

const router = useRouter();

// L'elenco arriva completo dal backend: l'ordinamento è eseguito in locale
const multiSortMeta = ref<DataTableSortMeta[]>([]);

const { data: result, isPending } = useChecklistTemplates();

const handleEdit = (id: number) => {
  router.push({ name: "/settings/checklists.[id].modifica", params: { id } });
};

// La pagina di creazione parte dalle domande del template scelto
const handleClone = (checklistTemplate: ChecklistTemplateDto) => {
  router.push({
    name: "/settings/checklists.crea",
    query: { idTemplate: checklistTemplate.id },
  });
};

const confirm = useConfirm();
const { mutate: deleteChecklistTemplate } = useDeleteChecklistTemplate();
const handleDelete = (event: Event, checklistTemplateId: number) => {
  confirm.require({
    target: event.currentTarget as HTMLElement,
    message: "Sei sicuro?",
    icon: InfoCircle,
    rejectProps: {
      label: "Annulla",
      severity: "secondary",
      outlined: true,
    },
    acceptProps: {
      label: "Conferma",
      severity: "danger",
    },
    accept: () => {
      deleteChecklistTemplate(checklistTemplateId, {
        onSuccess: () => {
          sendMessageSuccess("Modello di checklist cancellato");
        },
      });
    },
  });
};
</script>
<template>
  <DataTable
    :value="result"
    sortMode="multiple"
    removableSort
    v-model:multiSortMeta="multiSortMeta"
    stripedRows
    scrollable
    scrollHeight="calc(100vh - 18rem)"
    :loading="isPending"
  >
    <!-- <Column field="id" header="Id" sortable /> -->
    <Column field="cliente.codice" header="Codice cliente" sortable>
      <template #body="{ data }">
        <span v-if="data.cliente">{{ data.cliente.codice }}</span>
        <span v-else class="">N/A</span>
      </template>
    </Column>
    <Column field="cliente.denominazione" header="Cliente" sortable>
      <template #body="{ data }">
        <span v-if="data.cliente">{{ data.cliente.denominazione }}</span>
        <span v-else class="">Predefinita</span>
      </template>
    </Column>
    <Column>
      <template #body="{ data }">
        <Button
          iconOnly
          severity="secondary"
          rounded
          size="small"
          variant="text"
          @click="handleEdit(data.id)"
          v-tooltip="'Modifica'"
        >
          <PenToSquare></PenToSquare>
        </Button>
        <Button
          iconOnly
          severity="secondary"
          rounded
          size="small"
          variant="text"
          @click="handleClone(data)"
          v-tooltip="'Clona'"
        >
          <Copy></Copy>
        </Button>
        <Button
          v-if="data.cliente"
          iconOnly
          severity="secondary"
          rounded
          size="small"
          variant="text"
          @click="handleDelete($event, data.id)"
          v-tooltip="'Elimina'"
        >
          <Trash></Trash>
        </Button>
      </template>
    </Column>
  </DataTable>
</template>
